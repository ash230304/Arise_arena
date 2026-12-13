export default {
  devIndicators: false,
  outputFileTracingExcludes: { '/*': ['.arena-jvm/**/*', '.arena-auth/**/*'] },
  poweredByHeader: false,
  async headers() {
    return [
      {
        // TeaVM builds its javac bindings dynamically. Only the compiler gets this policy.
        source: '/java-compiler.mjs',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'self'; worker-src 'none'",
          },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
      {
        source: '/java-worker.mjs',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
          },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
      {
        source: '/practice.js',
        headers: [
          { key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'wasm-unsafe-eval'" },
        ],
      },
    ]
  },
}
