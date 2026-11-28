const profile=process.env.CT_PROFILE;
const config={distDir:profile==='production'?'.next-production':profile==='test'?'.next-test':'.next'};
export default config;
