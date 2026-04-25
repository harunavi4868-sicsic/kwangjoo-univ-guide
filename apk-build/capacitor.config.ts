import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gwangju.studyguide',
  appName: 'GU Study Guide',
  webDir: 'www',
  server: {
    url: 'https://gwangju-univ-guide.netlify.app',
    cleartext: true
  }
};

export default config;
