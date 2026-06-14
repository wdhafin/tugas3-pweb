// Define global Vue filters for formatting
Vue.filter('currency', function (value) {
  if (value === null || value === undefined) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
});

Vue.filter('quantity', function (value) {
  if (value === null || value === undefined) return '0 buah';
  return `${value} buah`;
});

// Function to load all components templates dynamically before mounting Vue
async function loadTemplates() {
  const templates = [
    { id: 'tpl-stock', url: 'templates/stock-table.html' },
    { id: 'tpl-tracking', url: 'templates/do-tracking.html' },
    { id: 'tpl-order', url: 'templates/order-form.html' },
    { id: 'tpl-badge', url: 'templates/status-badge.html' },
    { id: 'tpl-modal', url: 'templates/app-modal.html' }
  ];

  for (const t of templates) {
    try {
      const response = await fetch(t.url);
      if (!response.ok) {
        throw new Error(`Failed to load template ${t.id} from ${t.url}`);
      }
      const html = await response.text();
      const element = document.getElementById(t.id);
      if (element) {
        element.innerHTML = html;
      }
    } catch (error) {
      console.error(`Error fetching template ${t.id}:`, error);
    }
  }
}

// Start the application after templates are loaded
loadTemplates().then(() => {
  new Vue({
    el: '#app',
    data: {
      tab: 'stok',
      state: {
        stok: [],
        tracking: [],
        paket: [],
        pengirimanList: [],
        upbjjList: [],
        kategoriList: []
      }
    },
    mounted() {
      this.fetchData();
    },
    methods: {
      async fetchData() {
        // Ambil semua data dari dataBahanAjar.json via api.js
        const data = await apiService.getAllData();
        // Mapping state sesuai struktur data existing
        this.state.stok = data.stok || [];
        this.state.tracking = data.tracking || [];
        this.state.paket = data.paket || [];
        this.state.pengirimanList = data.pengirimanList || [];
        this.state.upbjjList = data.upbjjList || [];
        this.state.kategoriList = data.kategoriList || [];
      },
      // Handler untuk pesanan baru (dari form pemesanan)
      handleNewDO(newDO) {
        this.state.tracking.push(newDO);
        // Switch ke tab tracking untuk melihat pesanan yang baru dibuat
        this.tab = 'tracking';
      },
      // Handler untuk DO baru (dari form tracking)
      handleCreateDO(newDO) {
        this.state.tracking.push(newDO);
      },
      // Handler untuk tambah progress pengiriman DO
      handleAddProgress({ doNumber, progress }) {
        const item = this.state.tracking.find(x => Object.keys(x)[0] === doNumber);
        if (item && item[doNumber]) {
          item[doNumber].perjalanan.push(progress);
          // Update status DO secara otomatis berdasarkan milestone terbaru
          item[doNumber].status = progress.keterangan;
        }
      },
      // Handler CRUD Stok Buku
      handleAddItem(newItem) {
        this.state.stok.push(newItem);
        alert(`Bahan ajar "${newItem.judul}" (${newItem.kode}) berhasil ditambahkan.`);
      },
      handleUpdateItem({ originalKode, updatedItem }) {
        const index = this.state.stok.findIndex(x => x.kode === originalKode);
        if (index !== -1) {
          // Ganti data di array secara reaktif
          this.state.stok.splice(index, 1, updatedItem);
          alert(`Bahan ajar "${updatedItem.judul}" berhasil diperbarui.`);
        }
      },
      handleDeleteItem(kode) {
        const index = this.state.stok.findIndex(x => x.kode === kode);
        if (index !== -1) {
          const title = this.state.stok[index].judul;
          this.state.stok.splice(index, 1);
          alert(`Bahan ajar "${title}" (${kode}) telah dihapus.`);
        }
      }
    }
  });
});
