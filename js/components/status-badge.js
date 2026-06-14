Vue.component('status-badge', {
  template: '#tpl-badge',
  props: {
    qty: {
      type: Number,
      required: true
    },
    safety: {
      type: Number,
      required: true
    }
  },
  computed: {
    statusText() {
      if (this.qty >= this.safety) {
        return 'Aman';
      } else if (this.qty > 0) {
        return 'Menipis';
      } else {
        return 'Kosong';
      }
    },
    statusClass() {
      if (this.qty >= this.safety) {
        return 'status-aman';
      } else if (this.qty > 0) {
        return 'status-menipis';
      } else {
        return 'status-kosong';
      }
    },
    statusSymbol() {
      if (this.qty >= this.safety) {
        return '✅';
      } else if (this.qty > 0) {
        return '⚠️';
      } else {
        return '❌';
      }
    }
  }
});
