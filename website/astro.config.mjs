import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

export default defineConfig({
  site: 'https://kiethuynh0904.github.io',
  base: '/react-native-nitro-toast',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Nitro Toast',
      description:
        'Native toasts for React Native, drawn with SwiftUI on iOS and Jetpack Compose on Android.',
      favicon: '/favicon.svg',
      logo: {
        light: './src/assets/logo-light.svg',
        dark: './src/assets/logo-dark.svg',
        alt: '',
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/kiethuynh0904/react-native-nitro-toast',
        },
        {
          icon: 'heart',
          label: 'Sponsor',
          href: 'https://github.com/sponsors/kiethuynh0904',
        },
      ],
      editLink: {
        baseUrl:
          'https://github.com/kiethuynh0904/react-native-nitro-toast/edit/master/website/',
      },
      customCss: [
        '@fontsource-variable/inter',
        '@fontsource-variable/jetbrains-mono',
        './src/styles/theme.css',
      ],
      components: {
        Header: './src/components/Header.astro',
        Hero: './src/components/Home.astro',
        PageTitle: './src/components/PageTitle.astro',
        ThemeSelect: './src/components/ThemeToggle.astro',
      },
      expressiveCode: {
        themes: ['github-dark-default', 'github-light-default'],
        styleOverrides: {
          borderRadius: '12px',
          borderColor: 'var(--sl-color-hairline-light)',
          codeBackground: 'var(--toast-well)',
          codeFontFamily: 'var(--__sl-font-mono)',
          frames: {
            shadowColor: 'transparent',
            terminalBackground: 'var(--toast-well)',
            editorBackground: 'var(--toast-well)',
          },
        },
        defaultProps: { frame: 'none' },
      },
      sidebar: [
        {
          label: 'Start',
          items: ['start/installation', 'start/first-toast'],
        },
        {
          label: 'Guides',
          items: [
            'guides/actions',
            'guides/promises',
            'guides/stacked-toasts',
            'guides/update-and-dismiss',
            'guides/style',
            'guides/accessibility',
          ],
        },
        {
          label: 'Reference',
          items: [
            'reference/functions',
            'reference/options',
            'reference/troubleshooting',
          ],
        },
      ],
      plugins: [starlightLinksValidator()],
    }),
  ],
})
