Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket: {
      type: Array,
      required: true
    },
    ekspedisi: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      order: this.getEmptyOrder(),
      errorMsg: ''
    };
  },
  computed: {
    selectedPaketDetails() {
      if (!this.order.paket) return null;
      return this.paket.find(p => p.kode === this.order.paket) || null;
    }
  },
  methods: {
    getEmptyOrder() {
      return {
        nim: '',
        nama: '',
        paket: '',
        ekspedisi: ''
      };
    },
    getMatkulTitle(kodeMatkul) {
      // Mengambil judul matkul dari state stok di root instance
      const b = this.$root.state.stok.find(x => x.kode === kodeMatkul);
      return b ? b.judul : 'Judul tidak ditemukan';
    },
    resetForm() {
      this.order = this.getEmptyOrder();
      this.errorMsg = '';
    },
    getIndonesianDate(date) {
      const months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
      ];
      const day = date.getDate();
      const month = months[date.getMonth()];
      const year = date.getFullYear();
      return `${day} ${month} ${year}`;
    },
    getCurrentDateTimeFormatted() {
      const now = new Date();
      const YYYY = now.getFullYear();
      const MM = String(now.getMonth() + 1).padStart(2, '0');
      const DD = String(now.getDate()).padStart(2, '0');
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      return `${YYYY}-${MM}-${DD} ${hh}:${mm}:${ss}`;
    },
    generateNextDONumber() {
      let maxSeq = 0;
      // Membaca data tracking yang ada di root instance
      const trackingList = this.$root.state.tracking || [];
      trackingList.forEach(item => {
        const key = Object.keys(item)[0];
        if (key && key.startsWith('DO2025-')) {
          const seqStr = key.replace('DO2025-', '');
          const seq = parseInt(seqStr, 10);
          if (!isNaN(seq) && seq > maxSeq) {
            maxSeq = seq;
          }
        }
      });
      const nextSeq = maxSeq + 1;
      return 'DO2025-' + String(nextSeq).padStart(4, '0');
    },
    submitOrder() {
      if (!this.order.nim || !this.order.nama || !this.order.paket || !this.order.ekspedisi) {
        this.errorMsg = 'Semua field wajib diisi.';
        return;
      }

      const nextDoCode = this.generateNextDONumber();
      const newDO = {
        [nextDoCode]: {
          nim: this.order.nim,
          nama: this.order.nama,
          status: 'Dalam Perjalanan',
          ekspedisi: this.order.ekspedisi,
          tanggalKirim: this.getIndonesianDate(new Date()),
          paket: this.order.paket,
          total: this.selectedPaketDetails.harga,
          perjalanan: [
            {
              waktu: this.getCurrentDateTimeFormatted(),
              keterangan: 'Pesanan berhasil dibuat melalui halaman pemesanan'
            }
          ]
        }
      };

      this.$emit('created', newDO);
      
      // Beritahu user & reset
      alert(`Pesanan berhasil dibuat dengan Nomor DO: ${nextDoCode}`);
      this.resetForm();
    }
  }
});
