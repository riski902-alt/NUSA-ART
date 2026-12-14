import {
  ArtBranch,
  DifficultyLevel,
  QuestionSourceMode,
  QuizQuestion,
  RegionId,
} from '../types/game';

export const REGIONS: Array<{
  id: RegionId;
  label: string;
  shortDesc: string;
  coordinates: { x: number; y: number };
}> = [
  {
    id: 'Semua Nusantara',
    label: 'Seluruh Nusantara',
    shortDesc: 'Sabang hingga Merauke',
    coordinates: { x: 460, y: 155 },
  },
  {
    id: 'Sumatera',
    label: 'Sumatera',
    shortDesc: 'Aceh, Minangkabau, Melayu',
    coordinates: { x: 145, y: 120 },
  },
  {
    id: 'Jawa',
    label: 'Jawa',
    shortDesc: 'Betawi, Sunda, Jawa Tengah & Timur',
    coordinates: { x: 310, y: 225 },
  },
  {
    id: 'Bali & Nusa Tenggara',
    label: 'Bali & Nusa Tenggara',
    shortDesc: 'Bali, Lombok, Pulau Rote NTT',
    coordinates: { x: 445, y: 235 },
  },
  {
    id: 'Kalimantan',
    label: 'Kalimantan',
    shortDesc: 'Dayak, Banjar, Kutai',
    coordinates: { x: 375, y: 118 },
  },
  {
    id: 'Sulawesi',
    label: 'Sulawesi',
    shortDesc: 'Toraja, Bugis, Makassar',
    coordinates: { x: 515, y: 132 },
  },
  {
    id: 'Maluku & Papua',
    label: 'Maluku & Papua',
    shortDesc: 'Maluku, Asmat, Cenderawasih',
    coordinates: { x: 715, y: 155 },
  },
];

// Seluruh 15 Soal Pilihan Ganda Resmi dari PDF Terlampir + Soal Pengayaan Daerah Nusantara
export const QUESTION_BANK: QuizQuestion[] = [
  // ========================
  // 15 SOAL RESMI PDF TERLAMPIR
  // ========================
  {
    id: 'pdf-1',
    pdfNumber: 1,
    isOfficialPdf: true,
    branch: 'Seni Rupa',
    region: 'Nusantara Umum',
    regionGroup: 'Jawa',
    difficulty: 'Mudah',
    prompt:
      'Ragam hias Nusantara banyak terinspirasi dari kekayaan flora dan fauna setempat yang digayakan tanpa menghilangkan ciri khas aslinya. Teknik penggayaan bentuk objek alam menjadi motif dekoratif yang indah disebut...',
    options: ['Deformasi', 'Stilasi', 'Distorsi', 'Komposisi'],
    correctIndex: 1, // B
    explanation:
      'Stilasi adalah teknik menggayakan atau menyederhanakan bentuk asli objek alam (flora, fauna, figuratif) menjadi motif hias dekoratif tanpa meninggalkan karakter aslinya.',
    culturalNote: 'Banyak diterapkan pada ukiran Jepara, batik parang/mega mendung, dan ornamen rumah adat.',
  },
  {
    id: 'pdf-2',
    pdfNumber: 2,
    isOfficialPdf: true,
    branch: 'Seni Rupa',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Sedang',
    prompt:
      'Kain batik tulis tradisional dari daerah pesisir utara Jawa (seperti Pekalongan dan Cirebon) memiliki karakteristik visual yang berbeda dibandingkan batik keraton Yogyakarta dan Surakarta. Ciri khas utama batik pesisiran adalah...',
    options: [
      'Menggunakan warna-warna cerah yang beragam serta motif tumbuhan, hewan laut, dan akulturasi budaya',
      'Terbatas pada warna sogan (cokelat), hitam, dan putih dengan aturan pakem keraton yang ketat',
      'Hanya menampilkan motif geometris parang dan kawung yang melambangkan kekuasaan raja',
      'Dibuat menggunakan teknik tenun ikat tanpa melalui proses perintangan warna menggunakan malam',
    ],
    correctIndex: 0, // A
    explanation:
      'Batik pesisiran terbuka terhadap budaya luar (Tiongkok, Arab, Eropa) sehingga warnanya cerah beragam (merah, biru, hijau) dengan motif flora-fauna pesisir.',
    culturalNote: 'Contoh terkenalnya adalah Batik Mega Mendung Cirebon dan Batik Jlamprang Pekalongan.',
  },
  {
    id: 'pdf-3',
    pdfNumber: 3,
    isOfficialPdf: true,
    branch: 'Seni Rupa',
    region: 'Sulawesi',
    regionGroup: 'Sulawesi',
    difficulty: 'Mudah',
    prompt:
      'Seni ukir kayu dari Jepara (Jawa Tengah) dan ukiran pada rumah adat Tongkonan di Toraja (Sulawesi Selatan) merupakan warisan seni kriya Nusantara yang bernilai tinggi. Teknik pembuatan karya ukir kayu dilakukan dengan cara...',
    options: [
      'Membentuk bubur kayu menggunakan cetakan tekan',
      'Menyusun potongan kayu kecil secara mozaik di atas papan',
      'Mengurangi dan memahat permukaan kayu menggunakan alat pahat serta palu',
      'Menganyam bilah kayu tipis secara menyilang hingga membentuk bidang',
    ],
    correctIndex: 2, // C
    explanation:
      'Teknik ukir kayu (kriya pahat) dilakukan dengan mengurangi bagian permukaan kayu menggunakan pahat (kuku, pengot, kol) dan palu ganden.',
    culturalNote: 'Motif ukiran Toraja disebut Pa’ssura’ yang sarat makna filosofis kehidupan masyarakat.',
  },
  {
    id: 'pdf-4',
    pdfNumber: 4,
    isOfficialPdf: true,
    branch: 'Seni Rupa',
    region: 'Maluku & Papua',
    regionGroup: 'Maluku & Papua',
    difficulty: 'Sedang',
    prompt:
      'Perhatikan karya seni rupa Nusantara berikut: (1) Patung Asmat dari Papua yang dibuat untuk upacara penghormatan leluhur, dan (2) Gerabah Kasongan dari Bantul yang dimanfaatkan sebagai wadah air atau pot tanaman. Perbedaan fungsi kedua karya tersebut adalah...',
    options: [
      'Karya (1) berfungsi estetis/ritual (seni murni), sedangkan karya (2) berfungsi praktis sehari-hari (seni terapan)',
      'Karya (1) merupakan karya dua dimensi, sedangkan karya (2) merupakan karya tiga dimensi',
      'Karya (1) dibuat dengan teknik cetak tuang, sedangkan karya (2) dibuat dengan teknik butsir',
      'Karya (1) dan karya (2) sama-sama diciptakan murni sebagai hiasan dinding ruang tamu',
    ],
    correctIndex: 0, // A
    explanation:
      'Patung Asmat berorientasi pada ekspresi spiritual/estetis (seni murni/ritual), sedangkan gerabah wadah air memiliki nilai guna praktis (seni terapan).',
    culturalNote: 'Suku Asmat dikenal dunia sebagai pemahat kayu tradisional berbakat di pesisir selatan Papua.',
  },
  {
    id: 'pdf-5',
    pdfNumber: 5,
    isOfficialPdf: true,
    branch: 'Seni Musik',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Mudah',
    prompt:
      'Sebagian besar musik tradisional karawitan di Jawa, Sunda, dan Bali menggunakan sistem tangga nada pentatonis yang terdiri atas lima nada pokok dalam satu oktaf. Dua jenis laras tangga nada pentatonis utama pada gamelan adalah...',
    options: [
      'Mayor dan Minor',
      'Pelog dan Slendro',
      'Diatonis dan Kromatis',
      'Kromatis dan Enharmonis',
    ],
    correctIndex: 1, // B
    explanation:
      'Karawitan Jawa, Sunda, dan Bali menggunakan dua sistem laras pentatonis utama yaitu Slendro (5 nada berjarak relatif sama) dan Pelog (diambil 5 nada pokok dari 7 nada).',
    culturalNote: 'Laras Slendro cenderung memberi kesan gagah dan ceria, sedangkan Pelog terasa khidmat dan syahdu.',
  },
  {
    id: 'pdf-6',
    pdfNumber: 6,
    isOfficialPdf: true,
    branch: 'Seni Musik',
    region: 'Bali & Nusa Tenggara',
    regionGroup: 'Bali & Nusa Tenggara',
    difficulty: 'Sedang',
    prompt:
      'Sasando merupakan alat musik tradisional kebanggaan masyarakat Pulau Rote, Nusa Tenggara Timur, yang terbuat dari bambu dan wadah resonansi daun lontar. Berdasarkan sumber bunyinya, sasando dan kecapi Sunda diklasifikasikan sebagai alat musik...',
    options: [
      'Idiofon (sumber bunyi dari badan alat musik itu sendiri)',
      'Aerofon (sumber bunyi dari getaran kolom udara yang ditiup)',
      'Membranofon (sumber bunyi dari selaput kulit yang dipukul)',
      'Kordofon (sumber bunyi dari dawai atau senar yang dipetik)',
    ],
    correctIndex: 3, // D
    explanation:
      'Sasando dan kecapi menghasilkan bunyi dari getaran senar/dawai yang dipetik, sehingga termasuk golongan Kordofon.',
    culturalNote: 'Daun lontar pada Sasando dilipat menyerupai kipas setengah lingkaran sebagai resonator alami.',
  },
  {
    id: 'pdf-7',
    pdfNumber: 7,
    isOfficialPdf: true,
    branch: 'Seni Musik',
    region: 'Bali & Nusa Tenggara',
    regionGroup: 'Bali & Nusa Tenggara',
    difficulty: 'Mudah',
    prompt:
      'Dalam pertunjukan ansambel gamelan Jawa maupun Bali, terdapat instrumen perkusi bermembran kulit yang bertugas mengatur jalannya irama, memberi aba-aba peralihan bagian lagu, serta mengendalikan cepat lambatnya tempo penyajian. Instrumen yang dimaksud adalah...',
    options: ['Saron', 'Bonang', 'Kendang', 'Gender'],
    correctIndex: 2, // C
    explanation:
      'Kendang (membranofon) berperan sebagai pemimpin irama (pamurba irama) yang mengatur tempo dan peralihan gending pada gamelan.',
    culturalNote: 'Di Bali terdapat kendang lanang (laki-laki) dan kendang wadon (perempuan) yang dimainkan berpasangan.',
  },
  {
    id: 'pdf-8',
    pdfNumber: 8,
    isOfficialPdf: true,
    branch: 'Seni Musik',
    region: 'Nusantara Umum',
    regionGroup: 'Sumatera',
    difficulty: 'Mudah',
    prompt:
      'Lagu daerah Nusantara sering dinyanyikan secara berkelompok dalam satu suara (unisono) pada upacara adat maupun kegiatan masyarakat. Pengertian teknik bernyanyi secara unisono adalah...',
    options: [
      'Bernyanyi bersama-sama dalam satu kelompok dengan membawakan satu melodi pokok yang sama',
      'Bernyanyi solo diiringi oleh permainan orkestra alat musik gesek dan tiup',
      'Bernyanyi secara bersahut-sahutan menggunakan pembagian empat jenis suara berbeda',
      'Menyanyikan lagu daerah tanpa iringan alat musik dengan improvisasi bebas',
    ],
    correctIndex: 0, // A
    explanation:
      'Unisono berasal dari kata "uni" (satu) dan "sono" (suara), yakni bernyanyi berkelompok membawakan satu jalur melodi yang sama secara kompak.',
    culturalNote: 'Lagu daerah seperti Bungong Jeumpa atau Apuse sangat sering dinyanyikan secara unisono.',
  },
  {
    id: 'pdf-9',
    pdfNumber: 9,
    isOfficialPdf: true,
    branch: 'Seni Tari',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Sedang',
    prompt:
      'Tari Saman dari Provinsi Aceh yang telah diakui UNESCO sebagai Warisan Budaya Takbenda sangat terkenal dengan kekompakan gerak tangan, tepukan dada, serta jentikan jari dalam tempo yang makin lama makin cepat. Jenis iringan musik yang digunakan dalam pementasan Tari Saman adalah...',
    options: [
      'Iringan eksternal dari seperangkat gamelan dan alat musik tiup modern',
      'Iringan internal yang bersumber dari suara syair, tepukan tangan, dan tepukan dada penari',
      'Iringan rekaman musik orkestra yang diputar melalui pengeras suara panggung',
      'Iringan alat musik petik sasando dan tifa yang dimainkan dari balik layar',
    ],
    correctIndex: 1, // B
    explanation:
      'Tari Saman murni memakai iringan internal dari tubuh dan vokal para penarinya (nyanyian syair Aceh, tepukan tangan, tepukan dada, dan jentikan jari).',
    culturalNote: 'Syair dalam Tari Saman berisi nasihat keagamaan, persatuan, dan budi pekerti.',
  },
  {
    id: 'pdf-10',
    pdfNumber: 10,
    isOfficialPdf: true,
    branch: 'Seni Tari',
    region: 'Nusantara Umum',
    regionGroup: 'Kalimantan',
    difficulty: 'Sulit',
    prompt:
      'Tari tradisional di daerah pesisir pantai cenderung memiliki gerak yang lincah, bersemangat, dan posisi kaki terbuka, sedangkan tari klasik keraton di pedalaman cenderung halus, pelan, dan penuh ketenangan. Faktor utama yang memengaruhi perbedaan karakteristik tersebut adalah...',
    options: [
      'Harga kostum dan bahan kain yang digunakan oleh para penari',
      'Jumlah penonton yang hadir menyaksikan pertunjukan tari',
      'Kondisi lingkungan geografis, mata pencaharian, dan tata nilai budaya setempat',
      'Ukuran luas lantai panggung tempat tarian tersebut dipentaskan',
    ],
    correctIndex: 2, // C
    explanation:
      'Letak geografis, mata pencaharian (nelayan pesisir yang dinamis vs budaya istana agraris yang sakral), serta tata nilai sosial membentuk karakter gerak tari daerah.',
    culturalNote: 'Contohnya Tari Zapin Melayu pesisir yang dinamis dibanding Tari Bedhaya Keraton yang sakral dan meditatif.',
  },
  {
    id: 'pdf-11',
    pdfNumber: 11,
    isOfficialPdf: true,
    branch: 'Seni Tari',
    region: 'Bali & Nusa Tenggara',
    regionGroup: 'Bali & Nusa Tenggara',
    difficulty: 'Sedang',
    prompt:
      'Keunikan gerak khas pada Tari Pendet dan Tari Legong dari Bali yang dilakukan penari dengan menggerakkan bola mata ke kiri dan ke kanan secara tajam serta tegas mengikuti aksen tabuh gamelan disebut gerak...',
    options: ['Ngithing', 'Seledet', 'Mendhak', 'Tanjak'],
    correctIndex: 1, // B
    explanation:
      'Seledet adalah teknik gerak lirikan bola mata yang tajam ke samping kiri atau kanan dan menjadi ciri ikonik tari Bali.',
    culturalNote: 'Sementara Ngithing adalah sikap jari tangan Jawa, dan Mendhak adalah sikap lutut merendah.',
  },
  {
    id: 'pdf-12',
    pdfNumber: 12,
    isOfficialPdf: true,
    branch: 'Seni Tari',
    region: 'Sulawesi',
    regionGroup: 'Sulawesi',
    difficulty: 'Mudah',
    prompt:
      'Dalam pertunjukan Tari Pakarena dari Sulawesi Selatan yang menggambarkan kelembutan dan kesetiaan perempuan, para penari menggenggam dan mengayunkan kipas secara anggun mengikuti irama gandrang. Kipas yang digunakan penari dalam tarian tersebut berfungsi sebagai...',
    options: ['Pola lantai', 'Tata rias panggung', 'Properti tari', 'Level gerak'],
    correctIndex: 2, // C
    explanation:
      'Segala benda atau perlengkapan yang dibawa dan dimainkan oleh penari di atas pentas untuk memperkuat karakter dan ekspresi disebut properti tari.',
    culturalNote: 'Tari Pakarena merupakan warisan budaya Kerajaan Gowa yang memadukan gerak lembut dengan tabuhan gendang bertempo kuat.',
  },
  {
    id: 'pdf-13',
    pdfNumber: 13,
    isOfficialPdf: true,
    branch: 'Seni Teater',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Sulit',
    prompt:
      'Indonesia memiliki beragam bentuk teater tradisional daerah, seperti Lenong dari Betawi, Ketoprak dari Jawa Tengah, Ludruk dari Jawa Timur, dan Randai dari Minangkabau. Ciri khas utama teater tradisional dibandingkan teater modern adalah...',
    options: [
      'Selalu dipentaskan di gedung tertutup dengan naskah baku yang tidak boleh diubah sedikit pun',
      'Mengandalkan improvisasi pemain, menyatu dengan penonton, dan memadukan unsur dialog, musik, serta tari',
      'Tidak menggunakan iringan musik daerah dan sepenuhnya memakai tata lampu digital',
      'Hanya mengangkat kisah fiksi ilmiah masa depan tanpa pesan moral masyarakat',
    ],
    correctIndex: 1, // B
    explanation:
      'Teater tradisional bersifat komunal dan cair: dialognya banyak berimprovisasi (tanpa naskah kaku), akrab berinteraksi dengan penonton, serta terpadu dengan musik dan tari.',
    culturalNote: 'Ketoprak menggunakan gamelan Jawa, sedangkan Lenong diiringi Gambang Kromong Betawi.',
  },
  {
    id: 'pdf-14',
    pdfNumber: 14,
    isOfficialPdf: true,
    branch: 'Seni Teater',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Sedang',
    prompt:
      'Teater tradisional Randai dari Sumatera Barat memiliki keunikan bentuk penyajian karena menggabungkan seni peran, bakaba (bercerita), musik talempong, dan gerakan bela diri tradisional Minangkabau. Gerakan dasar yang menjadi ciri khas langkah pemain Randai berasal dari...',
    options: ['Pencak silat', 'Tari saman', 'Wayang orang', 'Pantomim'],
    correctIndex: 0, // A
    explanation:
      'Pemain Randai bergerak membentuk lingkaran (galombang) menggunakan langkah-langkah Silek (Pencak Silat Minangkabau) yang dipadu tepukan celana gembung.',
    culturalNote: 'Randai biasanya dipentaskan di lapangan terbuka (medan nan bapaneh) dengan penonton melingkar.',
  },
  {
    id: 'pdf-15',
    pdfNumber: 15,
    isOfficialPdf: true,
    branch: 'Seni Teater',
    region: 'Nusantara Umum',
    regionGroup: 'Sumatera',
    difficulty: 'Mudah',
    prompt:
      'Dalam pertunjukan teater tutur atau drama rakyat Nusantara, seorang pemeran harus mampu melafalkan setiap kata dalam dialog maupun syair cerita dengan jelas agar pesan moral dapat dipahami seluruh penonton. Latihan dasar teater untuk melatih kejelasan pengucapan huruf vokal dan konsonan disebut...',
    options: ['Intonasi', 'Artikulasi', 'Mimik', 'Gestur'],
    correctIndex: 1, // B
    explanation:
      'Artikulasi adalah kejelasan pengucapan bunyi kata (huruf vokal a-i-u-e-o dan konsonan), sedangkan intonasi adalah tinggi-rendah nada suara.',
    culturalNote: 'Olah vokal terdiri atas latihan pernapasan diafragma, artikulasi, intonasi, dan proyeksi suara.',
  },

  // ========================
  // SOAL PENGAYAAN DAERAH NUSANTARA (UNTUK FILTER PER DAERAH & KESULITAN)
  // ========================
  {
    id: 'sum-1',
    isOfficialPdf: false,
    branch: 'Seni Rupa',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Mudah',
    prompt:
      'Kain tenun tradisional kebanggaan masyarakat Sumatera Selatan dan Minangkabau yang ditenun menggunakan benang emas atau perak berkilau disebut...',
    options: ['Batik Sogan', 'Kain Songket', 'Tenun Gringsing', 'Lurik Pedan'],
    correctIndex: 1,
    explanation:
      'Songket adalah kain tenun mewah khas Palembang, Minangkabau, dan Melayu yang disisipi benang emas atau perak.',
    culturalNote: 'Palembang dijuluki sebagai salah satu pusat Songket tertua di Nusantara sejak era Sriwijaya.',
  },
  {
    id: 'sum-2',
    isOfficialPdf: false,
    branch: 'Seni Musik',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Sulit',
    prompt:
      'Dalam ansambel musik tradisional Minangkabau, alat musik pukul berbentuk gong kecil dari kuningan yang disusun berjajar di atas bingkai kayu dan dimainkan dengan dua pemukul disebut...',
    options: ['Talempong', 'Gordang Sambilan', 'Saluang', 'Kolintang'],
    correctIndex: 0,
    explanation:
      'Talempong adalah instrumen idiofon berpencon dari Sumatera Barat yang bentuknya mirip bonang di Jawa.',
    culturalNote: 'Talempong sering dipadukan dengan tiupan Saluang dan Bansi pada upacara adat Minang.',
  },
  {
    id: 'sum-3',
    isOfficialPdf: false,
    branch: 'Seni Tari',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Mudah',
    prompt:
      'Tari Piring yang berasal dari Solok, Sumatera Barat menampilkan ketangkasan penari mengayunkan piring tanpa terjatuh dan diakhiri dengan menginjak pecahan piring. Properti utama tarian ini adalah...',
    options: ['Kipas bambu', 'Piring keramik', 'Payung hias', 'Topeng kayu'],
    correctIndex: 1,
    explanation:
      'Tari Piring menggunakan properti piring yang dipegang di kedua telapak tangan penari sebagai simbol rasa syukur atas hasil panen.',
    culturalNote: 'Dahulu Tari Piring menjadi ritual syukur panen masyarakat Minangkabau kepada Tuhan.',
  },
  {
    id: 'sum-4',
    isOfficialPdf: false,
    branch: 'Seni Teater',
    region: 'Sumatera',
    regionGroup: 'Sumatera',
    difficulty: 'Sulit',
    prompt:
      'Teater tradisional Mak Yong yang berasal dari Kepulauan Riau dan Sumatera Utara dikenal karena memadukan tarian, nyanyian, dan dialog berirama diiringi alat musik rebab serta gendang. Tokoh pembuka yang memimpin upacara pembukaan pentas disebut...',
    options: ['Pawang / Bomoh', 'Dalang Jemblung', 'Sinden', 'Bodon'],
    correctIndex: 0,
    explanation:
      'Dalam tradisi Mak Yong Melayu, pembukaan pentas (buka panggung) dipimpin oleh seorang Pawang sebelum kisah kerajaan dipentaskan.',
    culturalNote: 'Mak Yong telah berkembang di wilayah budaya Melayu pesisir sejak ratusan tahun lalu.',
  },
  {
    id: 'jaw-1',
    isOfficialPdf: false,
    branch: 'Seni Musik',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Mudah',
    prompt:
      'Alat musik tradisional dari Jawa Barat yang terbuat dari tabung-tabung bambu berbagai ukuran dan dimainkan dengan cara digoyangkan hingga menghasilkan satu nada harmonis adalah...',
    options: ['Angklung', 'Calung', 'Siter', 'Rebab'],
    correctIndex: 0,
    explanation:
      'Angklung dimainkan dengan cara digoyangkan sehingga tabung bambu berbenturan menghasilkan nada tertentu (idiofon).',
    culturalNote: 'Angklung diakui UNESCO sebagai Karya Agung Warisan Budaya Lisan dan Takbenda Manusia pada 2010.',
  },
  {
    id: 'jaw-2',
    isOfficialPdf: false,
    branch: 'Seni Tari',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Sedang',
    prompt:
      'Tari Jaipong dari Karawang dan Bandung (Jawa Barat) terkenal dengan gerak dinamis, atraktif, dan enerjik yang memadukan unsur pencak silat, ketuk tilu, dan topeng banjet. Seniman pencipta Tari Jaipong adalah...',
    options: ['Bagong Kussudiardja', 'Gugum Gumbira', 'I Wayan Diya', 'Huriah Adam'],
    correctIndex: 1,
    explanation:
      'Gugum Gumbira bersama H. Suanda menciptakan Tari Jaipongan di Bandung pada era 1970-an.',
    culturalNote: 'Ketukan kendang Jaipong yang tegas menjadi penggerak utama perubahan tempo gerakan penari.',
  },
  {
    id: 'jaw-3',
    isOfficialPdf: false,
    branch: 'Seni Teater',
    region: 'Jawa',
    regionGroup: 'Jawa',
    difficulty: 'Sedang',
    prompt:
      'Ludruk adalah seni teater rakyat khas Jawa Timur yang diawali dengan Tari Remo dan lawakan pembuka sebelum masuk ke lakon cerita sehari-hari. Bahasa utama yang digunakan dalam pementasan Ludruk adalah...',
    options: ['Bahasa Sunda Priangan', 'Bahasa Jawa dialek Surabaya/Jawa Timuran', 'Bahasa Melayu Riau', 'Bahasa Bali Halus'],
    correctIndex: 1,
    explanation:
      'Ludruk menggunakan bahasa Jawa dialek Surabaya/Timuran yang lugas dan akrab dengan kehidupan rakyat kecil serta perjuangan.',
    culturalNote: 'Tokoh terkenal pejuang teater Ludruk pada masa kemerdekaan adalah Cak Durasim.',
  },
  {
    id: 'bal-1',
    isOfficialPdf: false,
    branch: 'Seni Rupa',
    region: 'Bali & Nusa Tenggara',
    regionGroup: 'Bali & Nusa Tenggara',
    difficulty: 'Mudah',
    prompt:
      'Tenun Ikat khas Sumba dan Flores (Nusa Tenggara Timur) sering menampilkan motif kuda, ayam, dan manusia dengan warna alam dari akar mengkudu serta tarum. Teknik pewarnaan motif sebelum benang ditenun disebut teknik...',
    options: ['Ikat celup sebelum tenun', 'Sablon screen printing', 'Canting tulis malam', 'Pahat ukir kayu'],
    correctIndex: 0,
    explanation:
      'Pada tenun ikat, benang lungsin atau pakan diikat rapat dengan tali sebelum dicelup pewarna sehingga membentuk pola motif saat ditenun.',
    culturalNote: 'Satu helai kain Tenun Ikat Sumba dapat dikerjakan berbulan-bulan menggunakan pewarna alami.',
  },
  {
    id: 'bal-2',
    isOfficialPdf: false,
    branch: 'Seni Tari',
    region: 'Bali & Nusa Tenggara',
    regionGroup: 'Bali & Nusa Tenggara',
    difficulty: 'Sulit',
    prompt:
      'Dalam pementasan Tari Kecak dari Bali, puluhan penari laki-laki duduk melingkar sambil menyerukan bunyi "cak-cak-cak" secara bersahut-sahutan mengisahkan epos Ramayana. Pola gerak penari dan iringan yang digunakan Tari Kecak bercirikan...',
    options: [
      'Pola lantai melingkar tanpa alat musik (paduan suara vokal ritmis)',
      'Pola lantai lurus tunggal dengan orkestra piano dan biola',
      'Tari tunggal di atas panggung tertutup dengan gamelan pelog lengkap',
      'Tarian berpasangan memakai properti tombak dan perisai logam',
    ],
    correctIndex: 0,
    explanation:
      'Tari Kecak dipentaskan dalam formasi melingkar (pola lantai lengkung/lingkaran) dengan iringan vokal ritmis koor penari tanpa instrumen gamelan.',
    culturalNote: 'Tari Kecak dikembangkan pada tahun 1930-an oleh seniman Bali I Wayan Limbak dan Walter Spies.',
  },
  {
    id: 'kal-1',
    isOfficialPdf: false,
    branch: 'Seni Rupa',
    region: 'Kalimantan',
    regionGroup: 'Kalimantan',
    difficulty: 'Mudah',
    prompt:
      'Perisai kayu tradisional suku Dayak di Kalimantan yang dihiasi ukiran motif naga, burung enggang, serta warna kontras hitam, putih, dan merah disebut...',
    options: ['Mandau', 'Talawang', 'Kujang', 'Rencong'],
    correctIndex: 1,
    explanation:
      'Talawang adalah tameng/perisai tradisional suku Dayak dengan motif ukiran simbol pelindung dan keberanian.',
    culturalNote: 'Burung enggang (tingang) melambangkan kesucian, kepemimpinan, dan penjaga alam bagi masyarakat Dayak.',
  },
  {
    id: 'kal-2',
    isOfficialPdf: false,
    branch: 'Seni Musik',
    region: 'Kalimantan',
    regionGroup: 'Kalimantan',
    difficulty: 'Sedang',
    prompt:
      'Sape’ (Sampek) merupakan alat musik petik tradisional suku Dayak di Kalimantan yang badannya diukir indah menyerupai perahu atau motif sulur. Berdasarkan sumber bunyinya, Sape’ termasuk jenis alat musik...',
    options: ['Aerofon', 'Membranofon', 'Kordofon', 'Idiofon'],
    correctIndex: 2,
    explanation:
      'Sape’ menghasilkan suara dari dawai/senar yang dipetik pada badan resonansi kayu, sehingga diklasifikasikan sebagai Kordofon.',
    culturalNote: 'Alunan Sape’ biasanya dimainkan mengiringi Tari Hudoq atau upacara penyambutan tamu adat Dayak.',
  },
  {
    id: 'kal-3',
    isOfficialPdf: false,
    branch: 'Seni Tari',
    region: 'Kalimantan',
    regionGroup: 'Kalimantan',
    difficulty: 'Sedang',
    prompt:
      'Tari Giring-Giring dari Kalimantan Tengah dimainkan secara ceria dengan mengetukkan tongkat bambu berisi biji-bijian ke lantai secara ritmis. Fungsi tongkat bambu tersebut dalam seni tari adalah...',
    options: ['Tata lampu panggung', 'Properti tari sekaligus penghasil irama', 'Busana penutup kepala', 'Naskah dialog drama'],
    correctIndex: 1,
    explanation:
      'Tongkat bambu Giring-Giring berperan sebagai properti tari sekaligus menghasilkan bunyi gemerincing yang mempertegas ketukan gerak.',
    culturalNote: 'Tarian ini biasa dibawakan untuk menyambut tamu kehormatan dan ungkapan kegembiraan.',
  },
  {
    id: 'kal-4',
    isOfficialPdf: false,
    branch: 'Seni Teater',
    region: 'Kalimantan',
    regionGroup: 'Kalimantan',
    difficulty: 'Sulit',
    prompt:
      'Seni teater rakyat Mamanda yang berkembang di Kalimantan Selatan memiliki alur cerita kehidupan istana kerajaan Banjar dan penuh interaksi jenaka dengan penonton. Instrumen musik utama pengiring Mamanda adalah...',
    options: ['Gendang Mamanda dan biola/babun Banjar', 'Seperangkat gamelan Bali gong kebyar', 'Sasando dan tifa Papua', 'Angklung dan calung Sunda'],
    correctIndex: 0,
    explanation:
      'Pertunjukan Mamanda diiringi tabuhan gendang khas Banjar (babun), biola, dan gong kecil yang menandai kemunculan tokoh raja, wazir, atau perdana menteri.',
    culturalNote: 'Keunikan Mamanda adalah para penonton bebas menimpali atau berdialog langsung dengan tokoh di pentas.',
  },
  {
    id: 'sul-1',
    isOfficialPdf: false,
    branch: 'Seni Musik',
    region: 'Sulawesi',
    regionGroup: 'Sulawesi',
    difficulty: 'Mudah',
    prompt:
      'Alat musik tradisional asal Minahasa, Sulawesi Utara yang terbuat dari bilah-bilah kayu khusus berjajar dan dimainkan dengan cara dipukul menggunakan stik kayu adalah...',
    options: ['Kolintang', 'Angklung', 'Saluang', 'Sasando'],
    correctIndex: 0,
    explanation:
      'Kolintang adalah alat musik perkusi bernada (idiofon) dari kayu ringan seperti telur/bandaran khas Sulawesi Utara.',
    culturalNote: 'Kata Kolintang konon berasal dari bunyi "tong-ting-tang" yang berarti ajakan bermusik bersama.',
  },
  {
    id: 'sul-2',
    isOfficialPdf: false,
    branch: 'Seni Rupa',
    region: 'Sulawesi',
    regionGroup: 'Sulawesi',
    difficulty: 'Sulit',
    prompt:
      'Motif ukiran Toraja "Pa’tedong" yang terukir di bagian depan rumah adat Tongkonan terinspirasi dari bentuk kepala kerbau. Makna simbolis motif ragam hias fauna tersebut bagi masyarakat Toraja adalah...',
    options: [
      'Kemakmuran, kerja keras, dan derajat kehormatan keluarga',
      'Larangan berburu di hutan lindung',
      'Penanda jalur pelayaran kapal dagang',
      'Alat pengukur kecepatan angin laut',
    ],
    correctIndex: 0,
    explanation:
      'Tedong (kerbau) merupakan simbol kemakmuran dan status sosial sakral dalam adat masyarakat Toraja.',
    culturalNote: 'Ukiran Toraja memakai empat warna alam utama: hitam (arang), merah (tanah liat), kuning, dan putih (kapur).',
  },
  {
    id: 'sul-3',
    isOfficialPdf: false,
    branch: 'Seni Teater',
    region: 'Sulawesi',
    regionGroup: 'Sulawesi',
    difficulty: 'Sedang',
    prompt:
      'Kesenian tutur atau teater tradisional "Sinrilik" dari Makassar, Sulawesi Selatan dibawakan oleh seorang pencerita (Passinrilik) yang melantunkan kisah kepahlawanan sambil memainkan alat musik gesek tradisional bernama...',
    options: ['Keso-keso', 'Talempong', 'Kendang Sunda', 'Gambang'],
    correctIndex: 0,
    explanation:
      'Passinrilik menyanyikan syair kisah rakyat Makassar sambil menggesek alat musik berdawai dua bernama Keso-keso.',
    culturalNote: 'Kisah paling terkenal dalam Sinrilik adalah epos kepahlawanan Datu Museng dan Maipa Deapati.',
  },
  {
    id: 'pap-1',
    isOfficialPdf: false,
    branch: 'Seni Musik',
    region: 'Maluku & Papua',
    regionGroup: 'Maluku & Papua',
    difficulty: 'Mudah',
    prompt:
      'Alat musik pukul tradisional berbentuk tabung kayu ramping dengan satu sisi tertutup membran kulit biawak atau rusa yang menjadi ikon musik masyarakat Papua dan Maluku adalah...',
    options: ['Tifa', 'Bonang', 'Rebab', 'Kecapi'],
    correctIndex: 0,
    explanation:
      'Tifa adalah alat musik membranofon yang dipukul dengan telapak tangan untuk mengiringi tarian dan upacara adat di Papua serta Maluku.',
    culturalNote: 'Badan Tifa diukir dengan motif geometris khas suku setempat seperti Sentani, Asmat, atau Maluku.',
  },
  {
    id: 'pap-2',
    isOfficialPdf: false,
    branch: 'Seni Tari',
    region: 'Maluku & Papua',
    regionGroup: 'Maluku & Papua',
    difficulty: 'Sedang',
    prompt:
      'Tari Yospan (Yosim Pancar) adalah tari pergaulan khas Papua yang sangat enerjik dan memancarkan semangat persahabatan. Gerakan kaki melompat dan melangkah lincah pada Tari Yospan umumnya diiringi oleh alat musik...',
    options: ['Tifa, gitar akustik/ukulele, dan stem bas (kordofon & membranofon)', 'Seperangkat gamelan pelog', 'Talempong dan saluang', 'Angklung dan arumba'],
    correctIndex: 0,
    explanation:
      'Tari Yospan menggabungkan unsur musik tradisional Tifa dan petikan ukulele/gitar pengiring yang ceria.',
    culturalNote: 'Tari Yospan lahir dari akulturasi Tari Yosim dari Sarmi dan Tari Pancar dari Biak.',
  },
  {
    id: 'pap-3',
    isOfficialPdf: false,
    branch: 'Seni Rupa',
    region: 'Maluku & Papua',
    regionGroup: 'Maluku & Papua',
    difficulty: 'Sulit',
    prompt:
      'Lukisan kulit kayu khas Kampung Asei di Danau Sentani, Papua dibuat di atas kulit pohon khombow yang dipukul pipih lalu dilukis memakai pewarna alam (kapur putih, arang, dan tanah liat merah). Karya ini menunjukkan pemanfaatan...',
    options: [
      'Media alam organik lokal menjadi karya seni rupa dua dimensi bermakna simbolis',
      'Bahan sintetis plastik industri untuk cetakan massal',
      'Logam perunggu yang dicairkan dalam tungku pembakaran',
      'Kertas kanvas pabrik dengan cat minyak modern',
    ],
    correctIndex: 0,
    explanation:
      'Lukisan kulit kayu Sentani memanfaatkan bahan alam di sekitar Danau Sentani untuk menorehkan motif spiral (fou), ikan, dan simbol leluhur.',
    culturalNote: 'Motif spiral pada lukisan kulit kayu Sentani melambangkan kesatuan masyarakat dengan alam dan leluhur.',
  },
  {
    id: 'pap-4',
    isOfficialPdf: false,
    branch: 'Seni Teater',
    region: 'Maluku & Papua',
    regionGroup: 'Maluku & Papua',
    difficulty: 'Sedang',
    prompt:
      'Dalam tradisi pertunjukan cerita rakyat dan drama tutur dari Maluku seperti "Hena Hetu" atau dramatari rakyat Cakalele, unsur yang paling utama untuk membangun suasana heroik di hadapan penonton adalah...',
    options: [
      'Ekspresi mimik tegas, gestur tubuh kokoh, serta hentakan irama tifa dan teriakan penyemangat',
      'Bisikan pelan tanpa gerak tubuh di ruang kedap suara',
      'Hanya menampilkan proyeksi tulisan teks tanpa suara pemain',
      'Menghindari kontak mata dan tetap duduk diam sepanjang pertunjukan',
    ],
    correctIndex: 0,
    explanation:
      'Seni pertunjukan tradisional Maluku menonjolkan kekuatan gestur, mimik wajah ekspresif, serta perpaduan vokal dan ritme Tifa.',
    culturalNote: 'Tari dan drama rakyat Cakalele menggambarkan kesiapsiagaan menjaga tanah adat dengan perisai Salawaku.',
  },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getFilteredQuestions(options: {
  region: RegionId;
  difficulty: DifficultyLevel;
  branch: ArtBranch | 'Semua Cabang';
  sourceMode: QuestionSourceMode;
  extraAiQuestions?: QuizQuestion[];
}): QuizQuestion[] {
  const combined = [...QUESTION_BANK, ...(options.extraAiQuestions || [])];

  return combined.filter((q) => {
    if (options.sourceMode === 'pdf_only' && !q.isOfficialPdf) {
      return false;
    }
    if (options.region !== 'Semua Nusantara' && q.regionGroup !== options.region) {
      return false;
    }
    if (options.difficulty !== 'Semua Level' && q.difficulty !== options.difficulty) {
      return false;
    }
    if (options.branch !== 'Semua Cabang' && q.branch !== options.branch) {
      return false;
    }
    return true;
  });
}

/**
 * Membagi soal menjadi dua dek independen (Tim A dan Tim B)
 * sehingga kedua tim tidak pernah bertabrakan soal yang sama secara bersamaan
 * dan tidak perlu saling menunggu giliran!
 */
export function buildNonCollidingTeamDecks(
  pool: QuizQuestion[],
  fallbackPool: QuizQuestion[]
): { deckA: QuizQuestion[]; deckB: QuizQuestion[] } {
  let workingPool = pool.length >= 6 ? [...pool] : [...pool, ...fallbackPool.filter((f) => !pool.some((p) => p.id === f.id))];

  if (workingPool.length < 6) {
    workingPool = [...QUESTION_BANK];
  }

  const shuffled = shuffleArray(workingPool);
  const deckA: QuizQuestion[] = [];
  const deckB: QuizQuestion[] = [];

  shuffled.forEach((question, index) => {
    if (index % 2 === 0) {
      deckA.push(question);
    } else {
      deckB.push(question);
    }
  });

  // Pastikan setiap tim minimal punya 6 soal (jika dek habis, recycle urutan terbalik agar tetap tidak tabrakan)
  const ensureLength = (primary: QuizQuestion[], secondary: QuizQuestion[]): QuizQuestion[] => {
    const result = [...primary];
    if (result.length === 0 && secondary.length > 0) {
      return [...secondary].reverse();
    }
    while (result.length < 12) {
      const nextChunk = shuffleArray(primary.length > 0 ? primary : secondary);
      result.push(...nextChunk);
    }
    return result;
  };

  return {
    deckA: ensureLength(deckA, deckB),
    deckB: ensureLength(deckB, deckA),
  };
}
