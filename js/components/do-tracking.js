Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    data: {
      type: Array,
      required: true
    },
    ekspedisiList: {
      type: Array,
      required: true
    },
    paketList: {
      type: Array,
      required: true
    },
    stokList: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      searchQuery: '',
      activeSearchQuery: '',
      selectedDONumber: null,
      showAddDOForm: false,
      newDO: this.getEmptyNewDO(),
      doFormError: '',
      newProgressText: ''
    };
  },
  mounted() {
    // Set default tanggal kirim ke tanggal hari ini dalam format Indonesia
    this.newDO.tanggalKirim = this.getIndonesianDate(new Date());
  },
  watch: {
    // Watcher 2: Memantau ketika form tambah DO dibuka/ditutup untuk me-reset isi form
    showAddDOForm(isOpen) {
      if (isOpen) {
        this.resetDOForm();
      }
    }
  },
  computed: {
    flatTrackingList() {
      if (!this.data) return [];
      return this.data.map(item => {
        const doNumber = Object.keys(item)[0];
        const details = item[doNumber];
        return {
          doNumber,
          ...details
        };
      });
    },
    filteredTracking() {
      if (!this.activeSearchQuery) {
        return this.flatTrackingList;
      }
      const q = this.activeSearchQuery.toLowerCase().trim();
      return this.flatTrackingList.filter(item => {
        return (
          item.doNumber.toLowerCase().includes(q) ||
          item.nim.toLowerCase().includes(q)
        );
      });
    },
    activeDO() {
      if (!this.selectedDONumber) return null;
      return this.flatTrackingList.find(x => x.doNumber === this.selectedDONumber) || null;
    },
    nextDONumber() {
      let maxSeq = 0;
      this.flatTrackingList.forEach(item => {
        const key = item.doNumber;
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
    selectedPaketDetails() {
      if (!this.newDO.paket) return null;
      return this.paketList.find(p => p.kode === this.newDO.paket) || null;
    },
    formattedTotalHarga() {
      const details = this.selectedPaketDetails;
      if (!details) return 'Rp 0';
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(details.harga);
    }
  },
  methods: {
    getEmptyNewDO() {
      return {
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: this.getIndonesianDate(new Date()),
        status: 'Dalam Perjalanan'
      };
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
    getPaketName(paketKode) {
      const p = this.paketList.find(x => x.kode === paketKode);
      return p ? p.nama : paketKode;
    },
    getMatkulTitle(kodeMatkul) {
      const b = this.stokList.find(x => x.kode === kodeMatkul);
      return b ? b.judul : 'Judul tidak ditemukan';
    },
    performSearch() {
      this.activeSearchQuery = this.searchQuery;
      // Otomatis pilih item pertama jika ada
      if (this.filteredTracking.length > 0) {
        this.selectedDONumber = this.filteredTracking[0].doNumber;
      } else {
        this.selectedDONumber = null;
      }
    },
    clearSearch() {
      this.searchQuery = '';
      this.activeSearchQuery = '';
      this.selectedDONumber = null;
    },
    selectDO(doNumber) {
      this.selectedDONumber = doNumber;
    },
    resetDOForm() {
      this.newDO = this.getEmptyNewDO();
      this.doFormError = '';
    },
    submitDO() {
      if (!this.newDO.nim || !this.newDO.nama || !this.newDO.ekspedisi || !this.newDO.paket || !this.newDO.tanggalKirim) {
        this.doFormError = 'Semua field wajib diisi.';
        return;
      }

      const doCode = this.nextDONumber;
      const payload = {
        [doCode]: {
          nim: this.newDO.nim,
          nama: this.newDO.nama,
          status: 'Dalam Perjalanan',
          ekspedisi: this.newDO.ekspedisi,
          tanggalKirim: this.newDO.tanggalKirim,
          paket: this.newDO.paket,
          total: this.selectedPaketDetails.harga,
          perjalanan: [
            {
              waktu: this.getCurrentDateTimeFormatted(),
              keterangan: 'Delivery Order berhasil dibuat & diserahkan ke kurir'
            }
          ]
        }
      };

      this.$emit('create-do', payload);
      this.selectedDONumber = doCode; // Buka panel detail DO yang baru dibuat
      this.showAddDOForm = false;
      this.resetDOForm();
    },
    submitProgress() {
      if (!this.newProgressText.trim()) return;

      const waktuStr = this.getCurrentDateTimeFormatted();
      this.$emit('add-progress', {
        doNumber: this.selectedDONumber,
        progress: {
          waktu: waktuStr,
          keterangan: this.newProgressText.trim()
        }
      });

      this.newProgressText = '';
    }
  }
});
