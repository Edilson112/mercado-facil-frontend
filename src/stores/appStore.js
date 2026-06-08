import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', {
  state: () => ({
    refreshTrigger: 0
  }),
  
  actions: {
    triggerRefresh() {
      this.refreshTrigger++;
    }
  }
});