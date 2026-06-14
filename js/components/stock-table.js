Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: {
      type: Array,
      required: true
    },
    upbjjList: {
      type: Array,
      required: true
    },
    kategoriList: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      filterUpbjj: '',
      filterKategori: '',
      filterReorder: false,
      sortBy: 'judul',
      sortDesc: false,
      showAddForm: false,
      newItem: this.getEmptyNewItem(),
      addError: '',
      editingIndex: null,
      editItem: null,
      hoveredCode: null
    };
  },
  watch: {
    filterUpbjj(newUpbjj) {
      // Watcher 1: Mencegah filter kategori bentrok saat UPBJJ berubah
      if (newUpbjj && this.filterKategori) {
        const availableCategories = this.items
          .filter(item => item.upbjj === newUpbjj)
          .map(item => item.kategori);
        if (!availableCategories.includes(this.filterKategori)) {
          this.filterKategori = '';
        }
      }
    }
  },
  computed: {
    // Dependent dropdown filter
    filteredCategoryOptions() {
      if (!this.filterUpbjj) {
        return this.kategoriList;
      }
      const categoriesInUpbjj = this.items
        .filter(item => item.upbjj === this.filterUpbjj)
        .map(item => item.kategori);
      return this.kategoriList.filter(k => categoriesInUpbjj.includes(k));
    },
    sortedAndFilteredItems() {
      let filtered = this.items.slice();

      // Filter by UPBJJ
      if (this.filterUpbjj) {
        filtered = filtered.filter(item => item.upbjj === this.filterUpbjj);
      }

      // Filter by Kategori
      if (this.filterKategori) {
        filtered = filtered.filter(item => item.kategori === this.filterKategori);
      }

      // Filter by Reorder
      if (this.filterReorder) {
        filtered = filtered.filter(item => item.qty <= item.safety);
      }

      // Sort
      if (this.sortBy) {
        filtered.sort((a, b) => {
          let fieldA = a[this.sortBy];
          let fieldB = b[this.sortBy];

          if (typeof fieldA === 'string') {
            fieldA = fieldA.toLowerCase();
            fieldB = fieldB.toLowerCase();
          }

          if (fieldA < fieldB) return this.sortDesc ? 1 : -1;
          if (fieldA > fieldB) return this.sortDesc ? -1 : 1;
          return 0;
        });
      }

      return filtered;
    }
  },
  methods: {
    getEmptyNewItem() {
      return {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: null,
        qty: null,
        safety: null,
        catatanHTML: ''
      };
    },
    toggleSort(field) {
      if (this.sortBy === field) {
        this.sortDesc = !this.sortDesc;
      } else {
        this.sortBy = field;
        this.sortDesc = false;
      }
    },
    resetFilters() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
    },
    resetNewItemForm() {
      this.newItem = this.getEmptyNewItem();
      this.addError = '';
    },
    submitAdd() {
      // Validasi semua field
      const item = this.newItem;
      if (!item.kode || !item.judul || !item.kategori || !item.upbjj || !item.lokasiRak || item.harga === null || item.qty === null || item.safety === null) {
        this.addError = 'Semua field dengan tanda bintang (*) wajib diisi.';
        return;
      }

      // Cek apakah kode sudah ada
      const exists = this.items.some(x => x.kode.toLowerCase() === item.kode.toLowerCase());
      if (exists) {
        this.addError = `Kode Mata Kuliah "${item.kode}" sudah ada di database.`;
        return;
      }

      this.$emit('add-item', { ...this.newItem });
      this.resetNewItemForm();
      this.showAddForm = false;
    },
    startEdit(item, index) {
      this.editingIndex = index;
      this.editItem = JSON.parse(JSON.stringify(item));
    },
    saveEdit(index) {
      const item = this.editItem;
      if (!item.judul || !item.kategori || !item.upbjj || !item.lokasiRak || item.harga === null || item.qty === null || item.safety === null) {
        alert('Semua field wajib diisi.');
        return;
      }
      this.$emit('update-item', {
        originalKode: this.sortedAndFilteredItems[index].kode,
        updatedItem: this.editItem
      });
      this.editingIndex = null;
      this.editItem = null;
    },
    cancelEdit() {
      this.editingIndex = null;
      this.editItem = null;
    },
    confirmDelete(item) {
      const modal = this.$root.$refs.modal;
      if (modal) {
        modal.confirm(
          () => {
            this.$emit('delete-item', item.kode);
          },
          'Konfirmasi Hapus Buku',
          `Apakah Anda yakin ingin menghapus buku "${item.judul}" (${item.kode})?`
        );
      } else {
        // Fallback jika modal tidak terpasang
        if (confirm(`Apakah Anda yakin ingin menghapus buku "${item.judul}"?`)) {
          this.$emit('delete-item', item.kode);
        }
      }
    }
  }
});
