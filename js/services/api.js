const apiService = {
  async getAllData() {
    try {
      const response = await fetch('data/dataBahanAjar.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch data:', error);
      return {
        stok: [],
        tracking: [],
        paket: [],
        pengirimanList: [],
        upbjjList: [],
        kategoriList: []
      };
    }
  }
};
