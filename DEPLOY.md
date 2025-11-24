# 🚀 Guia de Deploy - Plus Gospel Boutique

Este documento contém instruções para fazer deploy da aplicação em diferentes plataformas.

## ✅ Pré-requisitos

- ✅ Build de produção criado (`npm run build`)
- ✅ Pasta `dist` gerada com sucesso
- ✅ Aplicação testada localmente (`npm run preview`)

## 🌐 Opções de Deploy

### 1. Netlify (Recomendado)

#### Deploy via Drag & Drop:
1. Acesse [netlify.com](https://netlify.com)
2. Faça login ou crie uma conta
3. Arraste a pasta `dist` para a área de deploy
4. Sua aplicação estará online em poucos segundos!

#### Deploy via Git:
1. Conecte seu repositório GitHub/GitLab
2. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
3. O arquivo `netlify.toml` já está configurado

### 2. Vercel

#### Deploy via CLI:
```bash
npm install -g vercel
vercel --prod
```

#### Deploy via Git:
1. Conecte seu repositório no [vercel.com](https://vercel.com)
2. As configurações estão no arquivo `vercel.json`

### 3. GitHub Pages

```bash
npm install --save-dev gh-pages
```

Adicione ao `package.json`:
```json
{
  "scripts": {
    "deploy": "gh-pages -d dist"
  },
  "homepage": "https://seuusuario.github.io/plusgospel-boutique"
}
```

Execute:
```bash
npm run build
npm run deploy
```

### 4. Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### 5. Surge.sh

```bash
npm install -g surge
cd dist
surge
```

## 📁 Estrutura do Build

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].css
│   └── index-[hash].js
├── logo/
└── [imagens públicas]
```

## 🔧 Configurações Importantes

### SPA Routing
- ✅ Configurado redirecionamento para `/index.html`
- ✅ Suporte a rotas do React Router

### Cache Headers
- ✅ Assets com cache de 1 ano
- ✅ HTML sem cache para atualizações

### Performance
- ⚠️ Bundle atual: ~1.16MB (pode ser otimizado)
- 💡 Considere code-splitting para chunks menores

## 🚀 Deploy Rápido

Para deploy imediato no Netlify:

1. **Comprima a pasta `dist`**:
   ```bash
   # No Windows
   Compress-Archive -Path dist -DestinationPath dist.zip
   ```

2. **Acesse [netlify.com/drop](https://app.netlify.com/drop)**

3. **Arraste o arquivo `dist.zip`**

4. **Sua aplicação estará online!** 🎉

## 📞 Suporte

Se encontrar problemas no deploy:
1. Verifique se o build foi executado com sucesso
2. Confirme que a pasta `dist` contém todos os arquivos
3. Teste localmente com `npm run preview`

---

**Plus Gospel Boutique** - Pronto para produção! ✨