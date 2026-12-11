#!/usr/bin/env bash
# Crée la clé d'envoi Google Play (upload key) de Studio Outlap.
#
# À lancer UNE SEULE FOIS par le propriétaire, dans Google Cloud Shell
# (https://shell.cloud.google.com : Java et keytool y sont déjà installés),
# JAMAIS dans le dépôt : la clé ne doit jamais être commitée.
#
#   bash creer-cle-envoi.sh
#
# Le script fabrique, dans le dossier ~/cle-envoi-studio-outlap :
#   - cle-envoi.jks            la clé (à sauvegarder hors du dépôt) ;
#   - secret-keystore.txt      la clé en base64, sur une ligne → secret PLAY_UPLOAD_KEYSTORE_BASE64 ;
#   - secret-mot-de-passe.txt  le mot de passe            → secret PLAY_UPLOAD_KEYSTORE_PASSWORD ;
#   - empreinte.txt            l'empreinte SHA-256 (publique) → variable PLAY_UPLOAD_KEY_SHA256.
set -euo pipefail

ALIAS="studio-outlap-upload" # doit rester identique à PLAY_UPLOAD_KEY_ALIAS dans build-test.yml
DIR="$HOME/cle-envoi-studio-outlap"

if [ -e "$DIR/cle-envoi.jks" ]; then
  echo "Une clé existe déjà dans $DIR : rien n'est écrasé." >&2
  exit 1
fi
command -v keytool >/dev/null || { echo "keytool introuvable : lance ce script dans Google Cloud Shell." >&2; exit 1; }

mkdir -p "$DIR"
chmod 700 "$DIR"
umask 077

# Mot de passe aléatoire, sans caractère spécial (évite les soucis de copier-coller).
MDP=$(openssl rand -base64 48 | tr -dc 'A-Za-z0-9' | head -c 32)

keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore "$DIR/cle-envoi.jks" \
  -alias "$ALIAS" \
  -keyalg RSA -keysize 4096 -validity 10000 \
  -storepass "$MDP" -keypass "$MDP" \
  -dname "CN=Studio Outlap upload key, O=Studio Outlap, C=FR" >/dev/null 2>&1

base64 -w0 "$DIR/cle-envoi.jks" > "$DIR/secret-keystore.txt"
printf '%s' "$MDP" > "$DIR/secret-mot-de-passe.txt"
keytool -list -v -keystore "$DIR/cle-envoi.jks" -storepass "$MDP" -alias "$ALIAS" \
  | grep -m1 "SHA256:" | sed 's/.*SHA256: *//' > "$DIR/empreinte.txt"

echo ""
echo "Clé d'envoi créée dans $DIR"
echo "Empreinte SHA-256 (publique) : $(cat "$DIR/empreinte.txt")"
echo ""
echo "Étape suivante : télécharge ces fichiers (menu ⋮ > Télécharger), puis suis le guide"
echo "« Clé d'envoi » de CLAUDE.md (section 12). Ensuite, efface ce dossier :"
echo "  rm -rf $DIR"
