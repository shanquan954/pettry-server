module.exports = {
  apps: [
    {
      name: 'nest-starter',
      script: 'dist/main.js',
      watch: false,
      instances: 'max',
      exec_mode: 'cluster',
    },
  ],
};
