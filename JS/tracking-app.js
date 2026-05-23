var trackingAwal = Object.keys(_bahanAjarData.tracking).map(function(noDO) {
    var d = _bahanAjarData.tracking[noDO];
    return {
        nomorDO:      noDO,
        nim:          d.nim,
        nama:         d.nama,
        status:       d.status,
        ekspedisi:    d.ekspedisi,
        tanggalKirim: d.tanggalKirim,
        paketKode:    d.paket,        
        total:        d.total,
        perjalanan:   d.perjalanan
    };
});


new Vue({
    el: '#app',

    data: {
        pengirimanList: _bahanAjarData.pengirimanList,
        paket:          _bahanAjarData.paket,
        trackingList:   trackingAwal,

        showFormDO: false,
        formDO:     {},
        errorsForm: {},

        queryLacak:          '',
        selectedDO:          null,
        lacakTidakDitemukan: false,

        notifSukses: ''
    },

    computed: {
        nextNoDO: function() {
            var year   = new Date().getFullYear();
            var prefix = 'DO' + year + '-';
            var angka  = this.trackingList.map(function(d) {
                var m = d.nomorDO.match(/DO\d{4}-(\d+)/);
                return m ? parseInt(m[1]) : 0;
            });
            var max = angka.length ? Math.max.apply(null, angka) : 0;
            return prefix + String(max + 1).padStart(3, '0');
        },

        selectedPaket: function() {
            if (!this.formDO || !this.formDO.paketKode) return null;
            return this.paket.find(function(p) { return p.kode === this.formDO.paketKode; }, this) || null;
        },

        perjalananReversed: function() {
            if (!this.selectedDO) return [];
            return this.selectedDO.perjalanan.slice().reverse();
        }
    },

    methods: {
        formatRupiah: function(n) {
            return Number(n).toLocaleString('id-ID');
        },

        badgeStatus: function(status) {
            if (!status) return '';
            var s = status.toLowerCase();
            if (s.includes('sampai') || s.includes('terkirim') || s.includes('diterima')) return 'badge-sampai';
            if (s.includes('perjalanan') || s.includes('diteruskan') || s.includes('hub')) return 'badge-kirim';
            return 'badge-proses';
        },

        bukaTambahDO: function() {
            var now  = new Date();
            var yyyy = now.getFullYear();
            var mm   = String(now.getMonth() + 1).padStart(2, '0');
            var dd   = String(now.getDate()).padStart(2, '0');
            this.formDO = {
                nim:          '',
                nama:         '',
                ekspedisi:    '',
                paketKode:    '',
                tanggalKirim: yyyy + '-' + mm + '-' + dd
            };
            this.errorsForm  = {};
            this.notifSukses = '';
            this.showFormDO  = true;
        },

        validasiDO: function() {
            var e = {};
            if (!this.formDO.nim)          e.nim          = 'NIM wajib diisi';
            if (!this.formDO.nama)         e.nama         = 'Nama wajib diisi';
            if (!this.formDO.ekspedisi)    e.ekspedisi    = 'Pilih ekspedisi';
            if (!this.formDO.paketKode)    e.paketKode    = 'Pilih paket';
            if (!this.formDO.tanggalKirim) e.tanggalKirim = 'Tanggal wajib diisi';
            this.errorsForm = e;
            return Object.keys(e).length === 0;
        },

        simpanDO: function() {
            if (!this.validasiDO()) return;
            var noDO  = this.nextNoDO;
            var paket = this.selectedPaket;
            var newDO = {
                nomorDO:      noDO,
                nim:          this.formDO.nim,
                nama:         this.formDO.nama,
                ekspedisi:    this.formDO.ekspedisi,
                paketKode:    this.formDO.paketKode,
                tanggalKirim: this.formDO.tanggalKirim,
                total:        paket ? paket.harga : 0,
                status:       'Diproses',
                perjalanan: [
                    {
                        waktu:      this.formDO.tanggalKirim + ' 08:00:00',
                        keterangan: 'DO dibuat dan sedang diproses'
                    }
                ]
            };
            this.trackingList.push(newDO);
            this.notifSukses         = noDO;
            this.showFormDO          = false;
            this.errorsForm          = {};
            this.selectedDO          = newDO;
            this.lacakTidakDitemukan = false;
            var vm = this;
            setTimeout(function() { vm.notifSukses = ''; }, 4000);
        },

        pilihDO: function(item) {
            this.selectedDO          = item;
            this.lacakTidakDitemukan = false;
            this.queryLacak          = item.nomorDO;
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        },

        lacak: function() {
            var q = this.queryLacak.trim().toUpperCase();
            if (!q) {
                this.selectedDO          = null;
                this.lacakTidakDitemukan = false;
                return;
            }
            var found = this.trackingList.find(function(d) { return d.nomorDO.toUpperCase() === q; });
            if (found) {
                this.selectedDO          = found;
                this.lacakTidakDitemukan = false;
            } else {
                this.selectedDO          = null;
                this.lacakTidakDitemukan = true;
            }
        }
    }
});
