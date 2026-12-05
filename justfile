set dotenv-load

# FTPS パスワードは gpg で暗号化して、リポジトリの外に置く
ftp_cred := env("FTP_CRED_FILE", env("HOME") / ".config/csharp-learn-ja/ftp-password.gpg")

build:
    #!/usr/bin/env bash
    set -euo pipefail
    if [[ -z "${SITE_URL:-}" ]]; then
        unset SITE_URL
    fi
    npm run build

deploy:
    #!/usr/bin/env bash
    set -euo pipefail

    : "${FTP_HOST:?Set FTP_HOST in .env or the environment}"
    : "${FTP_USER:?Set FTP_USER in .env or the environment}"
    if ! command -v lftp >/dev/null; then
        printf '%s\n' 'Error: lftp is required for just deploy.' >&2
        exit 1
    fi
    if [[ -z "${FTP_PASSWORD:-}" ]]; then
        cred='{{ftp_cred}}'
        if [[ ! -f "$cred" ]]; then
            printf '%s\n' "Error: no FTPS password. Run 'just ftp-login' first." >&2
            exit 1
        fi
        # gpg-agent がパスフレーズを覚えている間は入力なしで復号できる
        export GPG_TTY=$(tty 2>/dev/null || true)
        FTP_PASSWORD=$(gpg --quiet --decrypt "$cred")
    fi

    # ページ上で C# を動かすランナー（public/runner）は .NET 10 SDK でビルドする
    if command -v dotnet >/dev/null; then
        bash runner/build.sh
    elif [[ ! -f public/runner/runner.js ]]; then
        printf '%s\n' 'Error: public/runner is missing; install the .NET 10 SDK so runner/build.sh can build it.' >&2
        exit 1
    fi

    # 公開先: https://www.tik-choco.com/csharp/
    SITE_URL=${SITE_URL:-https://www.tik-choco.com} SITE_BASE=/csharp npm run build

    remote_dir=${FTP_REMOTE_DIR:-/www/csharp}
    # A trailing slash makes lftp append the local directory name.
    while [[ "$remote_dir" != / && "$remote_dir" == */ ]]; do
        remote_dir=${remote_dir%/}
    done

    lftp_quote() {
        local value=${1//\\/\\\\}
        printf "'%s'" "${value//\'/\\\'}"
    }

    # lftp は -e のコマンドを ; 区切りの 1 行で受け取る（改行区切りだと接続前に失敗する）
    commands="set cmd:fail-exit true; set ftp:ssl-force true; set ftp:ssl-protect-data true"
    commands+="; set ssl:verify-certificate $(lftp_quote "${FTP_VERIFY_CERT:-yes}")"
    commands+="; mirror -R --delete --verbose --parallel=4 ${MIRROR_FLAGS:-} -- dist/ $(lftp_quote "$remote_dir"); bye"
    LFTP_PASSWORD="$FTP_PASSWORD" lftp --norc -u "$FTP_USER" --env-password -p "${FTP_PORT:-21}" -e "$commands" "ftp://$FTP_HOST"

# FTPS パスワードを gpg（パスフレーズ）で暗号化して保存する
ftp-login:
    #!/usr/bin/env bash
    set -euo pipefail
    cred='{{ftp_cred}}'
    export GPG_TTY=$(tty)
    read -rsp 'FTPS password: ' password; echo
    [[ -n "$password" ]] || { echo 'Empty password; nothing saved.' >&2; exit 1; }
    mkdir -p "$(dirname "$cred")"
    chmod 700 "$(dirname "$cred")"
    printf '%s' "$password" | gpg --quiet --yes --symmetric --cipher-algo AES256 --output "$cred"
    chmod 600 "$cred"
    echo "Saved to $cred"
