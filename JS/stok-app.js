
new Vue({
    el: '#app',
    data: {
        upbjjList:    _bahanAjarData.upbjjList,
        kategoriList: _bahanAjarData.kategoriList,
        stok:         JSON.parse(JSON.stringify(_bahanAjarData.stok)),

        filter: {
            upbjj:    '',
            kategori: '',
            sort:     '',
            reorder:  false,
            kosong:   false
        },

        showForm:  false,
        modeEdit:  false,
        editIndex: null,
        form:      { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' },
        errors:    {},

        modalHapus: { show: false, kode: '' }
    },

    computed: {
        filteredStok: function() {
            var hasil = this.stok.slice();

            if (this.filter.upbjj)    hasil = hasil.filter(function(s) { return s.upbjj    === this.filter.upbjj;    }, this);
            if (this.filter.kategori) hasil = hasil.filter(function(s) { return s.kategori === this.filter.kategori; }, this);
            if (this.filter.kosong)   hasil = hasil.filter(function(s) { return s.qty === 0; });
            if (this.filter.reorder)  hasil = hasil.filter(function(s) { return s.qty < s.safety; });

            var sortMap = {
                judul_asc:  function(a,b) { return a.judul.localeCompare(b.judul); },
                judul_desc: function(a,b) { return b.judul.localeCompare(a.judul); },
                qty_asc:    function(a,b) { return a.qty - b.qty; },
                qty_desc:   function(a,b) { return b.qty - a.qty; },
                harga_asc:  function(a,b) { return a.harga - b.harga; },
                harga_desc: function(a,b) { return b.harga - a.harga; }
            };

            if (this.filter.sort && sortMap[this.filter.sort]) {
                hasil.sort(sortMap[this.filter.sort]);
            }

            return hasil;
        }
    },

    watch: {
        'filter.upbjj': function(val) {
            if (!val) this.filter.kategori = '';
        }
    },

    methods: {
        statusLabel: function(item) {
            if (item.qty === 0)         return 'Kosong';
            if (item.qty < item.safety) return 'Menipis';
            return 'Aman';
        },
        statusIcon: function(item) {
            if (item.qty === 0)         return '🔴';
            if (item.qty < item.safety) return '⚠️';
            return '✅';
        },
        statusClass: function(item) {
            if (item.qty === 0)         return 'badge-kosong';
            if (item.qty < item.safety) return 'badge-menipis';
            return 'badge-aman';
        },

        formatRupiah: function(n) {
            return Number(n).toLocaleString('id-ID');
        },

        setSort: function(field) {
            var asc  = field + '_asc';
            var desc = field + '_desc';
            this.filter.sort = (this.filter.sort === asc) ? desc : asc;
        },
        sortIcon: function(field) {
            if (this.filter.sort === field + '_asc')  return '▲';
            if (this.filter.sort === field + '_desc') return '▼';
            return '';
        },

        resetFilter: function() {
            this.filter = { upbjj: '', kategori: '', sort: '', reorder: false, kosong: false };
        },

        bukaTambah: function() {
            this.modeEdit  = false;
            this.editIndex = null;
            this.form      = { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' };
            this.errors    = {};
            this.showForm  = true;
        },

        bukaEdit: function(item) {
            this.modeEdit  = true;
            this.editIndex = this.stok.findIndex(function(s) { return s.kode === item.kode; });
            this.form      = Object.assign({}, item);
            this.errors    = {};
            this.showForm  = true;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },

        tutupForm: function() {
            this.showForm = false;
            this.errors   = {};
        },

        validasi: function() {
            var e    = {};
            var self = this;
            if (!self.form.kode)
                e.kode = 'Kode tidak boleh kosong';
            else if (!self.modeEdit && self.stok.some(function(s) { return s.kode === self.form.kode; }))
                e.kode = 'Kode sudah ada';
            if (!self.form.judul)                                 e.judul     = 'Judul tidak boleh kosong';
            if (!self.form.kategori)                              e.kategori  = 'Pilih kategori';
            if (!self.form.upbjj)                                 e.upbjj     = 'Pilih UT-Daerah';
            if (!self.form.lokasiRak)                             e.lokasiRak = 'Lokasi rak wajib diisi';
            if (self.form.harga === '' || self.form.harga < 0)    e.harga     = 'Harga tidak valid';
            if (self.form.qty   === '' || self.form.qty   < 0)    e.qty       = 'Jumlah tidak valid';
            if (self.form.safety === '' || self.form.safety < 0)  e.safety    = 'Safety tidak valid';
            this.errors = e;
            return Object.keys(e).length === 0;
        },

        simpanData: function() {
            if (!this.validasi()) return;
            if (this.modeEdit) {
                this.$set(this.stok, this.editIndex, Object.assign({}, this.form));
            } else {
                this.stok.push(Object.assign({}, this.form));
            }
            this.tutupForm();
        },

        hapusData: function(kode) {
            this.modalHapus = { show: true, kode: kode };
        },
        konfirmasiHapus: function() {
            this.stok = this.stok.filter(function(s) { return s.kode !== this.modalHapus.kode; }, this);
            this.modalHapus.show = false;
        }
    }
});
