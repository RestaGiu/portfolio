# Resta Giuliano — Product Designer Portfolio

Portfolio pessoal de Resta Giuliano, Product Designer focado em produtos B2B SaaS, dados e IA. O site apresenta estudos de caso, experiência e canais de contato em inglês, italiano e português.

## Stack

- Next.js 16
- React 19 e TypeScript
- Tailwind CSS
- Framer Motion e GSAP

## Desenvolvimento local

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Verificação e produção

```bash
npm run check
npm run build
npm run start
```

## Conteúdo

O conteúdo editorial e os dados estruturados dos projetos ficam em `content/site.ts` e `content/i18n.ts`. Marcas ficam em `public/brands/`.

As imagens originais ficam em `assets/images/`. O site usa versões WebP em vários tamanhos, geradas a partir delas e versionadas em `public/`. Depois de adicionar ou trocar uma imagem, rode:

```bash
npm run images
```

## Protótipo de gestão de obras

O case "Gestão de obras" leva a um protótipo em `/construction-management/`. O código fica em `prototypes/construction-management/` (Vite, React e Tailwind 4) e tem dependências próprias. Os dados são fictícios e a IA é simulada por palavras-chave, sem backend.

```bash
cd prototypes/construction-management
npm install
npm run dev      # desenvolvimento
npm run build    # gera public/construction-management/, que é versionado
```

## Licença

Todos os direitos reservados. O conteúdo, as imagens e os estudos de caso não podem ser reutilizados sem autorização.
