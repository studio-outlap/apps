#!/usr/bin/env bash
# Accès SANS CLÉ de GitHub Actions à Google Play (Workload Identity Federation).
#
# À lancer par le propriétaire dans Google Cloud Shell (https://shell.cloud.google.com),
# connecté avec le compte Google qui administre le projet (dev@studio-outlap.com) :
#
#   bash creer-acces-sans-cle.sh
#
# Ce que fait le script (il peut être relancé sans danger) :
#   1. active les API nécessaires dans le projet studio-outlap-play ;
#   2. crée un pool d'identités « github-actions » et un fournisseur OIDC GitHub
#      « studio-outlap-apps » qui n'accepte QUE :
#        - le dépôt studio-outlap/apps (vérifié par son nom ET ses numéros GitHub),
#        - la branche develop,
#        - les deux workflows d'envoi (build-test.yml et play-listing.yml) ;
#   3. autorise ce seul dépôt à agir en tant que github-play@… (rôle
#      roles/iam.workloadIdentityUser, sur ce compte de service uniquement) ;
#   4. affiche les deux valeurs à mettre dans GitHub, en VARIABLES (ce ne sont pas des secrets).
#
# Il ne crée AUCUNE clé, ne donne AUCUN rôle sur le projet et ne touche pas à Google Play.
set -euo pipefail

PROJECT_ID="studio-outlap-play"
SA_EMAIL="github-play@${PROJECT_ID}.iam.gserviceaccount.com"
POOL="github-actions"
PROVIDER="studio-outlap-apps"

# Le dépôt autorisé. Les numéros GitHub ne changent jamais, même si le dépôt est renommé ou
# si quelqu'un recrée un dépôt du même nom : ils empêchent toute usurpation.
REPO="studio-outlap/apps"
REPO_ID="1487550188"
OWNER_ID="366080665"
BRANCHE="refs/heads/develop"
WORKFLOWS="'${REPO}/.github/workflows/build-test.yml@${BRANCHE}', '${REPO}/.github/workflows/play-listing.yml@${BRANCHE}'"

command -v gcloud >/dev/null || { echo "gcloud introuvable : lance ce script dans Google Cloud Shell." >&2; exit 1; }

echo "Compte Google utilisé : $(gcloud config get-value account 2>/dev/null)"
gcloud config set project "$PROJECT_ID" >/dev/null
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
echo "Projet : $PROJECT_ID (numéro $PROJECT_NUMBER)"

# 0. Le compte de service doit exister, sans clé et sans rôle sur le projet.
gcloud iam service-accounts describe "$SA_EMAIL" >/dev/null 2>&1 || {
  echo "Le compte de service $SA_EMAIL n'existe pas : crée-le d'abord (sans aucun rôle)." >&2
  exit 1
}
CLES=$(gcloud iam service-accounts keys list --iam-account="$SA_EMAIL" --managed-by=user --format='value(name)' | wc -l)
if [ "$CLES" -gt 0 ]; then
  echo "⚠️  Ce compte de service a $CLES clé(s) JSON. Elles ne servent plus : supprime-les"
  echo "    (IAM et administration → Comptes de service → github-play → Clés)."
fi
ROLES=$(gcloud projects get-iam-policy "$PROJECT_ID" --flatten='bindings[].members' \
  --filter="bindings.members:serviceAccount:${SA_EMAIL}" --format='value(bindings.role)')
if [ -n "$ROLES" ]; then
  echo "⚠️  Ce compte de service a des rôles sur le projet, inutiles pour Google Play :"
  echo "$ROLES" | sed 's/^/      /'
fi

# 1. API : Google Play, et celles qui échangent le jeton GitHub contre un jeton Google.
echo "Activation des API…"
gcloud services enable androidpublisher.googleapis.com iam.googleapis.com \
  iamcredentials.googleapis.com sts.googleapis.com

# 2. Pool et fournisseur OIDC GitHub.
if ! gcloud iam workload-identity-pools describe "$POOL" --location=global >/dev/null 2>&1; then
  echo "Création du pool d'identités $POOL…"
  gcloud iam workload-identity-pools create "$POOL" --location=global \
    --display-name="GitHub Actions" \
    --description="Workflows GitHub de studio-outlap/apps (sans clé)"
fi

MAPPING="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_id=assertion.repository_id,attribute.ref=assertion.ref,attribute.workflow_ref=assertion.workflow_ref"
CONDITION="assertion.repository == '${REPO}' && assertion.repository_id == '${REPO_ID}' && assertion.repository_owner_id == '${OWNER_ID}' && assertion.ref == '${BRANCHE}' && assertion.ref_type == 'branch' && assertion.workflow_ref in [${WORKFLOWS}]"

if gcloud iam workload-identity-pools providers describe "$PROVIDER" --location=global \
  --workload-identity-pool="$POOL" >/dev/null 2>&1; then
  echo "Mise à jour du fournisseur $PROVIDER (même condition stricte)…"
  gcloud iam workload-identity-pools providers update-oidc "$PROVIDER" --location=global \
    --workload-identity-pool="$POOL" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="$MAPPING" --attribute-condition="$CONDITION"
else
  echo "Création du fournisseur $PROVIDER…"
  gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" --location=global \
    --workload-identity-pool="$POOL" \
    --display-name="studio-outlap/apps (develop)" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="$MAPPING" --attribute-condition="$CONDITION"
fi

# 3. Seul ce dépôt (par son numéro) peut agir en tant que github-play@….
MEMBRE="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL}/attribute.repository_id/${REPO_ID}"
echo "Autorisation du dépôt sur $SA_EMAIL…"
gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --role="roles/iam.workloadIdentityUser" --member="$MEMBRE" >/dev/null

FOURNISSEUR="projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL}/providers/${PROVIDER}"
cat <<FIN

✅ Terminé. Aucune clé n'a été créée.

À copier dans GitHub : dépôt studio-outlap/apps → Settings → Secrets and variables →
Actions → onglet « Variables » → « New repository variable » (VARIABLES, pas secrets) :

  Nom   : PLAY_WIF_PROVIDER
  Valeur: ${FOURNISSEUR}

  Nom   : PLAY_SERVICE_ACCOUNT
  Valeur: ${SA_EMAIL}

Seuls les workflows build-test.yml et play-listing.yml de la branche develop de
${REPO} peuvent maintenant obtenir un accès temporaire (1 heure) en tant que
${SA_EMAIL}. Il reste à inviter cette adresse dans la Play Console (CLAUDE.md §12).
FIN
