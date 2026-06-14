Vue.component('app-modal', {
  template: '#tpl-modal',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: 'Konfirmasi'
    },
    message: {
      type: String,
      default: 'Apakah Anda yakin?'
    }
  },
  data() {
    return {
      isVisible: this.visible,
      localTitle: this.title,
      localMessage: this.message,
      onConfirmCallback: null
    };
  },
  watch: {
    visible(val) {
      this.isVisible = val;
    },
    title(val) {
      this.localTitle = val;
    },
    message(val) {
      this.localMessage = val;
    }
  },
  methods: {
    show() {
      this.isVisible = true;
    },
    hide() {
      this.isVisible = false;
      this.onConfirmCallback = null;
    },
    confirm(callback, title = null, message = null) {
      this.onConfirmCallback = callback;
      if (title !== null) this.localTitle = title;
      if (message !== null) this.localMessage = message;
      this.isVisible = true;
    },
    onConfirm() {
      if (this.onConfirmCallback) {
        this.onConfirmCallback();
      }
      this.$emit('confirm');
      this.hide();
    },
    onCancel() {
      this.$emit('cancel');
      this.hide();
    }
  }
});
