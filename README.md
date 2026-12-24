# portfolio

The site at [takuk.me](https://takuk.me/). For now it is one page where the
squirrel from my icon hops around, with links to my X and GitHub accounts. A
portfolio will replace it.

## Development

[mise](https://mise.jdx.dev/) installs the tools and dependencies.

```sh
mise install
mise run dev
```

| Task | Command |
| --- | --- |
| Lint and format with fixes | `mise run fix` |
| Everything CI checks | `mise run ci` |
| Build and validate the Worker without uploading | `mise run build` |

## License

The code is available under the [MIT License](LICENSE).

The pictures are not. The squirrel is my icon, so `public/risu.png` and
`public/icon.png` are © risu, all rights reserved. Replace them if you reuse the
code.
