# 🏆 Campeonato Rei Pelé Curitiba — Portal Oficial

**A Lenda Inspira, O Futebol Move!**

Site profissional integrado com:
- 🔥 **Firebase Firestore** — banco de dados na nuvem
- ☁️ **Cloudinary** — hospedagem de fotos e vídeos
- 🎛️ **Painel administrativo** com balão flutuante

---

## 🌐 Publicando na Vercel

O arquivo principal já é `index.html` (padrão web). Para publicar:

1. Acesse https://vercel.com
2. Crie conta grátis (com Google/GitHub)
3. Clique em **"Add New Project"** → **"Deploy"**
4. Arraste a pasta `site-rei-pele` inteira OU faça upload do ZIP
5. Pronto! Seu site fica online em segundos com URL tipo `campeonato-rei-pele.vercel.app`

## 🚀 Testando localmente antes

**Importante:** Não abra `index.html` direto pelo Windows Explorer (`file://`). O Firebase precisa de HTTP. Rode um servidor local:

```bash
cd site-rei-pele
python3 -m http.server 8080
```

Acesse: **http://localhost:8080**

## 🔥 Firebase configurado

Projeto: **campeonato-rei-pele-site**

Coleções criadas automaticamente no Firestore:
- `teams` — times
- `players` — jogadores
- `referees` — árbitros
- `matches` — jogos
- `gallery` — fotos e vídeos
- `organizers` — organização
- `sponsors` — patrocinadores
- `config/main` — datas, taxas, premiação, endereço

### ⚠️ Regras do Firestore (obrigatório)

No Firebase Console → Firestore → aba **Regras**, cole:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

E clique em **Publicar**.

## ☁️ Cloudinary configurado

- **Cloud Name:** `dsl13c95c`
- **Upload Preset:** `Rei pele upload` (unsigned)
- **Pasta:** `rei-pele-curitiba`

Todos os uploads de fotos e vídeos vão automaticamente para o Cloudinary. Firestore salva apenas o link.

## 🎛️ Painel administrativo

Clique no **balão dourado 🔐** no canto inferior direito → senha **`1234`**

Você pode gerenciar:

| Seção | O que faz |
|-------|-----------|
| 🛡️ Times | Criar/deletar com brasão (URL ou upload) |
| 👤 Jogadores | Foto, número, posição, estatísticas |
| 🟨 Árbitros | Foto, descrição, jogos apitados |
| ⚽ **Jogos** | Data/horário/times/placar — aparece no dia agendado |
| 📸 Galeria | Fotos e vídeos (YouTube URL ou upload) |
| 🏢 Organização | PK & HF e equipe |
| 🤝 Patrocinadores | Logo, descrição, link |
| 🥇 **Premiação** | 1º, 2º e 3º lugar totalmente editáveis |
| ⚙️ Config gerais | Datas oficiais, taxas, endereço, WhatsApp |

## 📂 Estrutura de arquivos

```
site-rei-pele/
├── index.html          ← Página inicial (Vercel abre esta)
├── jogos.html
├── classificacao.html
├── equipes.html
├── jogadores.html
├── arbitragem.html
├── organizacao.html
├── galeria.html
├── premiacao.html
├── inscricoes.html
├── localizacao.html
├── patrocinadores.html
├── contato.html
├── css/style.css
├── js/
│   ├── firebase-config.js    ← Firebase
│   ├── cloudinary.js         ← Cloudinary
│   ├── db.js                 ← Banco de dados
│   ├── admin.js              ← Painel (balão)
│   └── main.js               ← Global
├── img/
└── README.md
```

## ✨ Recursos ativos

- ✅ Firebase Firestore (nuvem)
- ✅ Cloudinary (fotos/vídeos)
- ✅ Sincronização em tempo real (multi-dispositivo)
- ✅ Balão flutuante em todas as páginas
- ✅ Premiação editável (1º, 2º, 3º)
- ✅ Jogos aparecem no dia agendado
- ✅ Classificação automática
- ✅ Ranking de artilharia automático
- ✅ 100% responsivo (celular, tablet, PC)
- ✅ Identidade visual preto/dourado/branco
- ✅ Pronto para Vercel

## 🔒 Próximo passo (opcional mas recomendado)

Para trocar a senha `1234` por login real com e-mail/senha do Firebase Auth, me envie:

```
E-mail admin: _______________
Senha admin: _______________ (mín. 8 caracteres)
```

Isso deixa o painel totalmente seguro em produção.

---

© 2026 Campeonato Rei Pelé Curitiba • PK & HF
