import type {
  IDetailsListStrings,
  IHeatMapStrings,
  IIconPickerStrings,
  ILibraryStrings,
  ILocationPickerStrings,
  IPdfViewerStrings,
  IPhotoAlbumStrings,
  IPeoplePickerStrings,
  IProgressStrings,
  IListItemAttachmentsStrings,
  IListItemCommentsStrings,
  IQRCodeStrings,
  IRichTextEditorCropStrings,
  ISPFilePickerStrings,
  ISurveyStrings,
  ITextControlStrings,
} from './ILibraryStrings';
import { en } from './defaults/en';

type ExplicitStrings = Partial<ILibraryStrings>;

interface AdditionalComponentLabels {
  album: string;
  viewer: string;
  pdfViewer: string;
  code: string;
  download: string;
  thumbnails: string;
  survey: string;
  chooseFiles: string;
  dropFiles: string;
  removeFile: string;
  cropTitle: string;
  applyCrop: string;
  startSlideshow: string;
  stopSlideshow: string;
  fullscreen: string;
  exitFullscreen: string;
  selectFromSharePoint: string;
  selectFile: string;
}

const ADDITIONAL_LABELS: Record<string, AdditionalComponentLabels> = {
  ar: {
    album: 'ألبوم الصور', viewer: 'عارض الصور', pdfViewer: 'عارض PDF', code: 'رمز QR', download: 'تنزيل',
    thumbnails: 'الصور المصغرة', survey: 'استبيان', chooseFiles: 'اختيار الملفات', dropFiles: 'اسحب الملفات هنا أو اخترها',
    removeFile: 'إزالة الملف {0}', cropTitle: 'اقتصاص الصورة', applyCrop: 'تطبيق الاقتصاص', startSlideshow: 'بدء عرض الشرائح',
    stopSlideshow: 'إيقاف عرض الشرائح', fullscreen: 'الدخول إلى ملء الشاشة', exitFullscreen: 'الخروج من ملء الشاشة',
    selectFromSharePoint: 'اختيار من SharePoint', selectFile: 'اختيار ملف',
  },
  az: {
    album: 'Foto albomu', viewer: 'Foto görüntüləyicisi', pdfViewer: 'PDF görüntüləyicisi', code: 'QR kodu', download: 'Yüklə',
    thumbnails: 'Kiçik şəkillər', survey: 'Sorğu', chooseFiles: 'Faylları seç', dropFiles: 'Faylları buraya sürükləyin və ya seçin',
    removeFile: '{0} faylını sil', cropTitle: 'Şəkli kəs', applyCrop: 'Kəsməni tətbiq et', startSlideshow: 'Slayd nümayişini başlat',
    stopSlideshow: 'Slayd nümayişini dayandır', fullscreen: 'Tam ekrana keç', exitFullscreen: 'Tam ekrandan çıx',
    selectFromSharePoint: 'SharePoint-dən seç', selectFile: 'Fayl seç',
  },
  bg: {
    album: 'Фотоалбум', viewer: 'Преглед на снимки', pdfViewer: 'PDF преглед', code: 'QR код', download: 'Изтегляне',
    thumbnails: 'Миниатюри', survey: 'Анкета', chooseFiles: 'Избери файлове', dropFiles: 'Плъзнете файловете тук или ги изберете',
    removeFile: 'Премахване на {0}', cropTitle: 'Изрязване на изображението', applyCrop: 'Приложи изрязването', startSlideshow: 'Стартиране на слайдшоу',
    stopSlideshow: 'Спиране на слайдшоу', fullscreen: 'Вход в цял екран', exitFullscreen: 'Изход от цял екран',
    selectFromSharePoint: 'Избор от SharePoint', selectFile: 'Избор на файл',
  },
  bs: {
    album: 'Foto album', viewer: 'Preglednik fotografija', pdfViewer: 'PDF preglednik', code: 'QR kod', download: 'Preuzmi',
    thumbnails: 'Sličice', survey: 'Anketa', chooseFiles: 'Odaberi datoteke', dropFiles: 'Prevucite datoteke ovdje ili ih odaberite',
    removeFile: 'Ukloni {0}', cropTitle: 'Izreži sliku', applyCrop: 'Primijeni izrezivanje', startSlideshow: 'Pokreni projekciju slajdova',
    stopSlideshow: 'Zaustavi projekciju slajdova', fullscreen: 'Uđi u cijeli ekran', exitFullscreen: 'Izađi iz cijelog ekrana',
    selectFromSharePoint: 'Odaberi iz SharePointa', selectFile: 'Odaberi datoteku',
  },
  ca: {
    album: 'Àlbum de fotos', viewer: 'Visor de fotos', pdfViewer: 'Visor de PDF', code: 'Codi QR', download: 'Baixa',
    thumbnails: 'Miniatures', survey: 'Enquesta', chooseFiles: 'Tria fitxers', dropFiles: "Arrossega fitxers aquí o selecciona'ls",
    removeFile: 'Elimina {0}', cropTitle: 'Retalla la imatge', applyCrop: 'Aplica el retall', startSlideshow: 'Inicia la presentació',
    stopSlideshow: 'Atura la presentació', fullscreen: 'Entra en pantalla completa', exitFullscreen: 'Surt de la pantalla completa',
    selectFromSharePoint: 'Selecciona des de SharePoint', selectFile: 'Selecciona un fitxer',
  },
  cs: {
    album: 'Fotoalbum', viewer: 'Prohlížeč fotografií', pdfViewer: 'Prohlížeč PDF', code: 'QR kód', download: 'Stáhnout',
    thumbnails: 'Miniatury', survey: 'Průzkum', chooseFiles: 'Vybrat soubory', dropFiles: 'Přetáhněte soubory sem nebo je vyberte',
    removeFile: 'Odebrat {0}', cropTitle: 'Oříznout obrázek', applyCrop: 'Použít oříznutí', startSlideshow: 'Spustit prezentaci',
    stopSlideshow: 'Zastavit prezentaci', fullscreen: 'Celá obrazovka', exitFullscreen: 'Ukončit celou obrazovku',
    selectFromSharePoint: 'Vybrat ze SharePointu', selectFile: 'Vybrat soubor',
  },
  cy: {
    album: 'Albwm lluniau', viewer: 'Gwyliwr lluniau', pdfViewer: 'Gwyliwr PDF', code: 'Cod QR', download: 'Lawrlwytho',
    thumbnails: 'Mân-luniau', survey: 'Arolwg', chooseFiles: 'Dewis ffeiliau', dropFiles: 'Llusgwch ffeiliau yma neu dewiswch nhw',
    removeFile: 'Tynnu {0}', cropTitle: 'Cnwdio\'r ddelwedd', applyCrop: 'Cymhwyso\'r cnwd', startSlideshow: 'Cychwyn sioe sleidiau',
    stopSlideshow: 'Stopio sioe sleidiau', fullscreen: 'Sgrin lawn', exitFullscreen: 'Gadael sgrin lawn',
    selectFromSharePoint: 'Dewis o SharePoint', selectFile: 'Dewis ffeil',
  },
  da: {
    album: 'Fotoalbum', viewer: 'Fotofremviser', pdfViewer: 'PDF-fremviser', code: 'QR-kode', download: 'Download',
    thumbnails: 'Miniaturer', survey: 'Undersøgelse', chooseFiles: 'Vælg filer', dropFiles: 'Træk filer hertil eller vælg dem',
    removeFile: 'Fjern {0}', cropTitle: 'Beskær billede', applyCrop: 'Anvend beskæring', startSlideshow: 'Start diasshow',
    stopSlideshow: 'Stop diasshow', fullscreen: 'Fuld skærm', exitFullscreen: 'Afslut fuld skærm',
    selectFromSharePoint: 'Vælg fra SharePoint', selectFile: 'Vælg en fil',
  },
  de: {
    album: 'Fotoalbum', viewer: 'Fotobetrachter', pdfViewer: 'PDF-Viewer', code: 'QR-Code', download: 'Herunterladen',
    thumbnails: 'Miniaturansichten', survey: 'Umfrage', chooseFiles: 'Dateien auswählen', dropFiles: 'Dateien hierher ziehen oder auswählen',
    removeFile: '{0} entfernen', cropTitle: 'Bild zuschneiden', applyCrop: 'Zuschneiden anwenden', startSlideshow: 'Diashow starten',
    stopSlideshow: 'Diashow stoppen', fullscreen: 'Vollbild öffnen', exitFullscreen: 'Vollbild schließen',
    selectFromSharePoint: 'Aus SharePoint auswählen', selectFile: 'Datei auswählen',
  },
  el: {
    album: 'Φωτογραφικό άλμπουμ', viewer: 'Προβολή φωτογραφιών', pdfViewer: 'Προβολή PDF', code: 'Κωδικός QR', download: 'Λήψη',
    thumbnails: 'Μικρογραφίες', survey: 'Έρευνα', chooseFiles: 'Επιλογή αρχείων', dropFiles: 'Σύρετε αρχεία εδώ ή επιλέξτε τα',
    removeFile: 'Αφαίρεση {0}', cropTitle: 'Περικοπή εικόνας', applyCrop: 'Εφαρμογή περικοπής', startSlideshow: 'Έναρξη παρουσίασης',
    stopSlideshow: 'Διακοπή παρουσίασης', fullscreen: 'Είσοδος σε πλήρη οθόνη', exitFullscreen: 'Έξοδος από πλήρη οθόνη',
    selectFromSharePoint: 'Επιλογή από το SharePoint', selectFile: 'Επιλογή αρχείου',
  },
  es: {
    album: 'Álbum de fotos', viewer: 'Visor de fotos', pdfViewer: 'Visor de PDF', code: 'Código QR', download: 'Descargar',
    thumbnails: 'Miniaturas', survey: 'Encuesta', chooseFiles: 'Elegir archivos', dropFiles: 'Arrastra los archivos aquí o selecciónalos',
    removeFile: 'Quitar {0}', cropTitle: 'Recortar imagen', applyCrop: 'Aplicar recorte', startSlideshow: 'Iniciar presentación',
    stopSlideshow: 'Detener presentación', fullscreen: 'Entrar en pantalla completa', exitFullscreen: 'Salir de pantalla completa',
    selectFromSharePoint: 'Seleccionar desde SharePoint', selectFile: 'Seleccionar un archivo',
  },
  et: {
    album: 'Fotoalbum', viewer: 'Fotovaatur', pdfViewer: 'PDF-vaatur', code: 'QR-kood', download: 'Laadi alla',
    thumbnails: 'Pisipildid', survey: 'Küsitlus', chooseFiles: 'Vali failid', dropFiles: 'Lohista failid siia või vali need',
    removeFile: 'Eemalda {0}', cropTitle: 'Kärbi pilti', applyCrop: 'Rakenda kärpimine', startSlideshow: 'Käivita slaidiseanss',
    stopSlideshow: 'Peata slaidiseanss', fullscreen: 'Täisekraan', exitFullscreen: 'Välju täisekraanilt',
    selectFromSharePoint: 'Vali SharePointist', selectFile: 'Vali fail',
  },
  eu: {
    album: 'Argazki-albuma', viewer: 'Argazki-ikustailea', pdfViewer: 'PDF ikustailea', code: 'QR kodea', download: 'Deskargatu',
    thumbnails: 'Miniaturak', survey: 'Inkesta', chooseFiles: 'Aukeratu fitxategiak', dropFiles: 'Arrastatu fitxategiak hona edo hautatu',
    removeFile: 'Kendu {0}', cropTitle: 'Moztu irudia', applyCrop: 'Aplikatu mozketa', startSlideshow: 'Hasi diapositiba-aurkezpena',
    stopSlideshow: 'Gelditu diapositiba-aurkezpena', fullscreen: 'Pantaila osoa', exitFullscreen: 'Irten pantaila osotik',
    selectFromSharePoint: 'Aukeratu SharePoint-etik', selectFile: 'Aukeratu fitxategi bat',
  },
  fi: {
    album: 'Valokuva-albumi', viewer: 'Valokuvien katselu', pdfViewer: 'PDF-katselu', code: 'QR-koodi', download: 'Lataa',
    thumbnails: 'Pikkukuvat', survey: 'Kysely', chooseFiles: 'Valitse tiedostot', dropFiles: 'Vedä tiedostot tähän tai valitse ne',
    removeFile: 'Poista {0}', cropTitle: 'Rajaa kuva', applyCrop: 'Käytä rajausta', startSlideshow: 'Aloita diaesitys',
    stopSlideshow: 'Pysäytä diaesitys', fullscreen: 'Koko näyttö', exitFullscreen: 'Poistu koko näytöstä',
    selectFromSharePoint: 'Valitse SharePointista', selectFile: 'Valitse tiedosto',
  },
  fr: {
    album: 'Album photo', viewer: 'Visionneuse de photos', pdfViewer: 'Visionneuse PDF', code: 'Code QR', download: 'Télécharger',
    thumbnails: 'Miniatures', survey: 'Enquête', chooseFiles: 'Choisir des fichiers', dropFiles: 'Faites glisser les fichiers ici ou sélectionnez-les',
    removeFile: 'Supprimer {0}', cropTitle: 'Rogner l’image', applyCrop: 'Appliquer le rognage', startSlideshow: 'Démarrer le diaporama',
    stopSlideshow: 'Arrêter le diaporama', fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran',
    selectFromSharePoint: 'Sélectionner depuis SharePoint', selectFile: 'Sélectionner un fichier',
  },
  ga: {
    album: 'Albam grianghraf', viewer: 'Amharcóir grianghraf', pdfViewer: 'Amharcóir PDF', code: 'Cód QR', download: 'Íoslódáil',
    thumbnails: 'Mionsamhlacha', survey: 'Suirbhé', chooseFiles: 'Roghnaigh comhaid', dropFiles: 'Tarraing comhaid anseo nó roghnaigh iad',
    removeFile: 'Bain {0}', cropTitle: 'Bearr an íomhá', applyCrop: 'Cuir an bearradh i bhfeidhm', startSlideshow: 'Tosaigh an taispeántas sleamhnán',
    stopSlideshow: 'Stop an taispeántas sleamhnán', fullscreen: 'Scáileán iomlán', exitFullscreen: 'Fág an scáileán iomlán',
    selectFromSharePoint: 'Roghnaigh ó SharePoint', selectFile: 'Roghnaigh comhad',
  },
  gl: {
    album: 'Álbum de fotos', viewer: 'Visor de fotos', pdfViewer: 'Visor de PDF', code: 'Código QR', download: 'Descargar',
    thumbnails: 'Miniaturas', survey: 'Enquisa', chooseFiles: 'Escoller ficheiros', dropFiles: 'Arrastra os ficheiros aquí ou selecciónaos',
    removeFile: 'Eliminar {0}', cropTitle: 'Recortar imaxe', applyCrop: 'Aplicar recorte', startSlideshow: 'Iniciar presentación',
    stopSlideshow: 'Deter presentación', fullscreen: 'Entrar en pantalla completa', exitFullscreen: 'Saír da pantalla completa',
    selectFromSharePoint: 'Seleccionar desde SharePoint', selectFile: 'Seleccionar un ficheiro',
  },
  he: {
    album: 'אלבום תמונות', viewer: 'מציג תמונות', pdfViewer: 'מציג PDF', code: 'קוד QR', download: 'הורדה',
    thumbnails: 'תמונות ממוזערות', survey: 'סקר', chooseFiles: 'בחירת קבצים', dropFiles: 'גרור קבצים לכאן או בחר אותם',
    removeFile: 'הסרת {0}', cropTitle: 'חיתוך תמונה', applyCrop: 'החלת חיתוך', startSlideshow: 'התחלת מצגת',
    stopSlideshow: 'עצירת מצגת', fullscreen: 'כניסה למסך מלא', exitFullscreen: 'יציאה ממסך מלא',
    selectFromSharePoint: 'בחירה מ-SharePoint', selectFile: 'בחירת קובץ',
  },
  hi: {
    album: 'फोटो एल्बम', viewer: 'फोटो व्यूअर', pdfViewer: 'PDF व्यूअर', code: 'QR कोड', download: 'डाउनलोड करें',
    thumbnails: 'थंबनेल', survey: 'सर्वेक्षण', chooseFiles: 'फ़ाइलें चुनें', dropFiles: 'फ़ाइलें यहां खींचें या चुनें',
    removeFile: '{0} हटाएं', cropTitle: 'छवि क्रॉप करें', applyCrop: 'क्रॉप लागू करें', startSlideshow: 'स्लाइड शो शुरू करें',
    stopSlideshow: 'स्लाइड शो रोकें', fullscreen: 'पूर्ण स्क्रीन में प्रवेश करें', exitFullscreen: 'पूर्ण स्क्रीन से बाहर निकलें',
    selectFromSharePoint: 'SharePoint से चुनें', selectFile: 'फ़ाइल चुनें',
  },
  hr: {
    album: 'Fotoalbum', viewer: 'Preglednik fotografija', pdfViewer: 'PDF preglednik', code: 'QR kôd', download: 'Preuzmi',
    thumbnails: 'Minijature', survey: 'Anketa', chooseFiles: 'Odaberi datoteke', dropFiles: 'Povucite datoteke ovdje ili ih odaberite',
    removeFile: 'Ukloni {0}', cropTitle: 'Obreži sliku', applyCrop: 'Primijeni obrezivanje', startSlideshow: 'Pokreni prezentaciju',
    stopSlideshow: 'Zaustavi prezentaciju', fullscreen: 'Uđi u cijeli zaslon', exitFullscreen: 'Izađi iz cijelog zaslona',
    selectFromSharePoint: 'Odaberi iz SharePointa', selectFile: 'Odaberi datoteku',
  },
  hu: {
    album: 'Fotóalbum', viewer: 'Fotónézegető', pdfViewer: 'PDF-megtekintő', code: 'QR-kód', download: 'Letöltés',
    thumbnails: 'Miniatűrök', survey: 'Felmérés', chooseFiles: 'Fájlok kiválasztása', dropFiles: 'Húzza ide a fájlokat, vagy válassza ki őket',
    removeFile: '{0} eltávolítása', cropTitle: 'Kép körülvágása', applyCrop: 'Körülvágás alkalmazása', startSlideshow: 'Diavetítés indítása',
    stopSlideshow: 'Diavetítés leállítása', fullscreen: 'Teljes képernyő megnyitása', exitFullscreen: 'Kilépés a teljes képernyőből',
    selectFromSharePoint: 'Kiválasztás a SharePointból', selectFile: 'Fájl kiválasztása',
  },
  id: {
    album: 'Album foto', viewer: 'Penampil foto', pdfViewer: 'Penampil PDF', code: 'Kode QR', download: 'Unduh',
    thumbnails: 'Gambar mini', survey: 'Survei', chooseFiles: 'Pilih file', dropFiles: 'Seret file ke sini atau pilih',
    removeFile: 'Hapus {0}', cropTitle: 'Pangkas gambar', applyCrop: 'Terapkan pangkasan', startSlideshow: 'Mulai tayangan slide',
    stopSlideshow: 'Hentikan tayangan slide', fullscreen: 'Masuk layar penuh', exitFullscreen: 'Keluar layar penuh',
    selectFromSharePoint: 'Pilih dari SharePoint', selectFile: 'Pilih file',
  },
  it: {
    album: 'Album fotografico', viewer: 'Visualizzatore foto', pdfViewer: 'Visualizzatore PDF', code: 'Codice QR', download: 'Scarica',
    thumbnails: 'Anteprime', survey: 'Sondaggio', chooseFiles: 'Scegli file', dropFiles: 'Trascina qui i file o selezionali',
    removeFile: 'Rimuovi {0}', cropTitle: 'Ritaglia immagine', applyCrop: 'Applica ritaglio', startSlideshow: 'Avvia presentazione',
    stopSlideshow: 'Arresta presentazione', fullscreen: 'Entra a schermo intero', exitFullscreen: 'Esci da schermo intero',
    selectFromSharePoint: 'Seleziona da SharePoint', selectFile: 'Seleziona un file',
  },
  ja: {
    album: 'フォトアルバム', viewer: 'フォトビューアー', pdfViewer: 'PDF ビューアー', code: 'QR コード', download: 'ダウンロード',
    thumbnails: 'サムネイル', survey: 'アンケート', chooseFiles: 'ファイルを選択', dropFiles: 'ファイルをここにドロップするか選択してください',
    removeFile: '{0} を削除', cropTitle: '画像をトリミング', applyCrop: 'トリミングを適用', startSlideshow: 'スライドショーを開始',
    stopSlideshow: 'スライドショーを停止', fullscreen: '全画面表示にする', exitFullscreen: '全画面表示を終了',
    selectFromSharePoint: 'SharePoint から選択', selectFile: 'ファイルを選択',
  },
  kk: {
    album: 'Фотоальбом', viewer: 'Фото қарау құралы', pdfViewer: 'PDF қарау құралы', code: 'QR коды', download: 'Жүктеп алу',
    thumbnails: 'Нобайлар', survey: 'Сауалнама', chooseFiles: 'Файлдарды таңдау', dropFiles: 'Файлдарды осы жерге сүйреңіз немесе таңдаңыз',
    removeFile: '{0} жою', cropTitle: 'Суретті қию', applyCrop: 'Қиюды қолдану', startSlideshow: 'Слайд көрсетілімін бастау',
    stopSlideshow: 'Слайд көрсетілімін тоқтату', fullscreen: 'Толық экранға кіру', exitFullscreen: 'Толық экраннан шығу',
    selectFromSharePoint: 'SharePoint ішінен таңдау', selectFile: 'Файлды таңдау',
  },
  ko: {
    album: '사진 앨범', viewer: '사진 뷰어', pdfViewer: 'PDF 뷰어', code: 'QR 코드', download: '다운로드',
    thumbnails: '미리 보기', survey: '설문 조사', chooseFiles: '파일 선택', dropFiles: '여기에 파일을 끌어 놓거나 선택하세요',
    removeFile: '{0} 제거', cropTitle: '이미지 자르기', applyCrop: '자르기 적용', startSlideshow: '슬라이드 쇼 시작',
    stopSlideshow: '슬라이드 쇼 중지', fullscreen: '전체 화면으로 전환', exitFullscreen: '전체 화면 종료',
    selectFromSharePoint: 'SharePoint에서 선택', selectFile: '파일 선택',
  },
  lt: {
    album: 'Nuotraukų albumas', viewer: 'Nuotraukų peržiūros programa', pdfViewer: 'PDF peržiūros programa', code: 'QR kodas', download: 'Atsisiųsti',
    thumbnails: 'Miniatiūros', survey: 'Apklausa', chooseFiles: 'Pasirinkti failus', dropFiles: 'Nuvilkite failus čia arba pasirinkite juos',
    removeFile: 'Pašalinti {0}', cropTitle: 'Apkarpyti vaizdą', applyCrop: 'Taikyti apkarpymą', startSlideshow: 'Pradėti skaidrių demonstravimą',
    stopSlideshow: 'Stabdyti skaidrių demonstravimą', fullscreen: 'Įjungti viso ekrano režimą', exitFullscreen: 'Išeiti iš viso ekrano režimo',
    selectFromSharePoint: 'Pasirinkti iš SharePoint', selectFile: 'Pasirinkti failą',
  },
  lv: {
    album: 'Fotoalbums', viewer: 'Fotoattēlu skatītājs', pdfViewer: 'PDF skatītājs', code: 'QR kods', download: 'Lejupielādēt',
    thumbnails: 'Sīktēli', survey: 'Aptauja', chooseFiles: 'Izvēlēties failus', dropFiles: 'Velciet failus šeit vai izvēlieties tos',
    removeFile: 'Noņemt {0}', cropTitle: 'Apgriezt attēlu', applyCrop: 'Lietot apgriešanu', startSlideshow: 'Sākt slaidrādi',
    stopSlideshow: 'Apturēt slaidrādi', fullscreen: 'Atvērt pilnekrāna režīmu', exitFullscreen: 'Iziet no pilnekrāna režīma',
    selectFromSharePoint: 'Izvēlēties no SharePoint', selectFile: 'Izvēlēties failu',
  },
  mk: {
    album: 'Фотоалбум', viewer: 'Прегледувач на фотографии', pdfViewer: 'PDF прегледувач', code: 'QR код', download: 'Преземи',
    thumbnails: 'Сликички', survey: 'Анкета', chooseFiles: 'Избери датотеки', dropFiles: 'Повлечете ги датотеките овде или изберете ги',
    removeFile: 'Отстрани {0}', cropTitle: 'Исечи слика', applyCrop: 'Примени сечење', startSlideshow: 'Започни слајдшоу',
    stopSlideshow: 'Стопирај слајдшоу', fullscreen: 'Влези во цел екран', exitFullscreen: 'Излези од цел екран',
    selectFromSharePoint: 'Избери од SharePoint', selectFile: 'Избери датотека',
  },
  ms: {
    album: 'Album foto', viewer: 'Pemapar foto', pdfViewer: 'Pemapar PDF', code: 'Kod QR', download: 'Muat turun',
    thumbnails: 'Lakaran kecil', survey: 'Tinjauan', chooseFiles: 'Pilih fail', dropFiles: 'Seret fail ke sini atau pilihnya',
    removeFile: 'Alih keluar {0}', cropTitle: 'Pangkas imej', applyCrop: 'Gunakan pangkasan', startSlideshow: 'Mulakan tayangan slaid',
    stopSlideshow: 'Hentikan tayangan slaid', fullscreen: 'Masuk skrin penuh', exitFullscreen: 'Keluar skrin penuh',
    selectFromSharePoint: 'Pilih daripada SharePoint', selectFile: 'Pilih fail',
  },
  nb: {
    album: 'Fotoalbum', viewer: 'Fotofremviser', pdfViewer: 'PDF-leser', code: 'QR-kode', download: 'Last ned',
    thumbnails: 'Miniatyrbilder', survey: 'Undersøkelse', chooseFiles: 'Velg filer', dropFiles: 'Dra filer hit eller velg dem',
    removeFile: 'Fjern {0}', cropTitle: 'Beskjær bilde', applyCrop: 'Bruk beskjæring', startSlideshow: 'Start lysbildefremvisning',
    stopSlideshow: 'Stopp lysbildefremvisning', fullscreen: 'Gå til fullskjerm', exitFullscreen: 'Avslutt fullskjerm',
    selectFromSharePoint: 'Velg fra SharePoint', selectFile: 'Velg en fil',
  },
  nl: {
    album: 'Fotoalbum', viewer: 'Fotoviewer', pdfViewer: 'PDF-viewer', code: 'QR-code', download: 'Downloaden',
    thumbnails: 'Miniaturen', survey: 'Enquête', chooseFiles: 'Bestanden kiezen', dropFiles: 'Sleep bestanden hierheen of selecteer ze',
    removeFile: '{0} verwijderen', cropTitle: 'Afbeelding bijsnijden', applyCrop: 'Bijsnijden toepassen', startSlideshow: 'Diavoorstelling starten',
    stopSlideshow: 'Diavoorstelling stoppen', fullscreen: 'Volledig scherm openen', exitFullscreen: 'Volledig scherm sluiten',
    selectFromSharePoint: 'Selecteren uit SharePoint', selectFile: 'Bestand selecteren',
  },
  pl: {
    album: 'Album zdjęć', viewer: 'Przeglądarka zdjęć', pdfViewer: 'Przeglądarka PDF', code: 'Kod QR', download: 'Pobierz',
    thumbnails: 'Miniatury', survey: 'Ankieta', chooseFiles: 'Wybierz pliki', dropFiles: 'Przeciągnij pliki tutaj lub je wybierz',
    removeFile: 'Usuń {0}', cropTitle: 'Przytnij obraz', applyCrop: 'Zastosuj przycięcie', startSlideshow: 'Rozpocznij pokaz slajdów',
    stopSlideshow: 'Zatrzymaj pokaz slajdów', fullscreen: 'Włącz pełny ekran', exitFullscreen: 'Wyjdź z pełnego ekranu',
    selectFromSharePoint: 'Wybierz z SharePoint', selectFile: 'Wybierz plik',
  },
  pt: {
    album: 'Álbum de fotografias', viewer: 'Visualizador de fotografias', pdfViewer: 'Visualizador de PDF', code: 'Código QR', download: 'Transferir',
    thumbnails: 'Miniaturas de fotografias', survey: 'Inquérito', chooseFiles: 'Escolher ficheiros', dropFiles: 'Arraste ficheiros para aqui ou selecione ficheiros',
    removeFile: 'Remover {0}', cropTitle: 'Recortar imagem', applyCrop: 'Aplicar recorte', startSlideshow: 'Iniciar apresentação',
    stopSlideshow: 'Pausar apresentação', fullscreen: 'Entrar em ecrã inteiro', exitFullscreen: 'Sair do ecrã inteiro',
    selectFromSharePoint: 'Selecionar do SharePoint', selectFile: 'Selecionar um ficheiro',
  },
  ro: {
    album: 'Album foto', viewer: 'Vizualizator foto', pdfViewer: 'Vizualizator PDF', code: 'Cod QR', download: 'Descarcă',
    thumbnails: 'Miniaturi', survey: 'Sondaj', chooseFiles: 'Alege fișiere', dropFiles: 'Trage fișierele aici sau selectează-le',
    removeFile: 'Elimină {0}', cropTitle: 'Decupează imaginea', applyCrop: 'Aplică decuparea', startSlideshow: 'Pornește prezentarea',
    stopSlideshow: 'Oprește prezentarea', fullscreen: 'Intră în ecran complet', exitFullscreen: 'Ieși din ecran complet',
    selectFromSharePoint: 'Selectează din SharePoint', selectFile: 'Selectează un fișier',
  },
  ru: {
    album: 'Фотоальбом', viewer: 'Просмотр фотографий', pdfViewer: 'Просмотр PDF', code: 'QR-код', download: 'Скачать',
    thumbnails: 'Миниатюры', survey: 'Опрос', chooseFiles: 'Выбрать файлы', dropFiles: 'Перетащите файлы сюда или выберите их',
    removeFile: 'Удалить {0}', cropTitle: 'Обрезать изображение', applyCrop: 'Применить обрезку', startSlideshow: 'Запустить слайд-шоу',
    stopSlideshow: 'Остановить слайд-шоу', fullscreen: 'Открыть полный экран', exitFullscreen: 'Выйти из полноэкранного режима',
    selectFromSharePoint: 'Выбрать из SharePoint', selectFile: 'Выбрать файл',
  },
  sk: {
    album: 'Fotoalbum', viewer: 'Prehliadač fotografií', pdfViewer: 'Prehliadač PDF', code: 'QR kód', download: 'Stiahnuť',
    thumbnails: 'Miniatúry', survey: 'Prieskum', chooseFiles: 'Vybrať súbory', dropFiles: 'Presuňte súbory sem alebo ich vyberte',
    removeFile: 'Odstrániť {0}', cropTitle: 'Orezať obrázok', applyCrop: 'Použiť orezanie', startSlideshow: 'Spustiť prezentáciu',
    stopSlideshow: 'Zastaviť prezentáciu', fullscreen: 'Celá obrazovka', exitFullscreen: 'Ukončiť celú obrazovku',
    selectFromSharePoint: 'Vybrať zo SharePointu', selectFile: 'Vybrať súbor',
  },
  sl: {
    album: 'Fotoalbum', viewer: 'Pregledovalnik fotografij', pdfViewer: 'Pregledovalnik PDF', code: 'Koda QR', download: 'Prenos',
    thumbnails: 'Sličice', survey: 'Anketa', chooseFiles: 'Izberite datoteke', dropFiles: 'Povlecite datoteke sem ali jih izberite',
    removeFile: 'Odstrani {0}', cropTitle: 'Obreži sliko', applyCrop: 'Uporabi obrezovanje', startSlideshow: 'Začni diaprojekcijo',
    stopSlideshow: 'Ustavi diaprojekcijo', fullscreen: 'Vstopi v celozaslonski način', exitFullscreen: 'Izhod iz celozaslonskega načina',
    selectFromSharePoint: 'Izberi iz SharePointa', selectFile: 'Izberi datoteko',
  },
  sr: {
    album: 'Фото албум', viewer: 'Прегледач фотографија', pdfViewer: 'PDF прегледач', code: 'QR код', download: 'Преузми',
    thumbnails: 'Сличице', survey: 'Анкета', chooseFiles: 'Изаберите датотеке', dropFiles: 'Превуците датотеке овде или их изаберите',
    removeFile: 'Уклони {0}', cropTitle: 'Опсеци слику', applyCrop: 'Примени опсецање', startSlideshow: 'Покрени пројекцију слајдова',
    stopSlideshow: 'Заустави пројекцију слајдова', fullscreen: 'Уђи у цео екран', exitFullscreen: 'Изађи из целог екрана',
    selectFromSharePoint: 'Изабери из SharePoint-а', selectFile: 'Изабери датотеку',
  },
  sv: {
    album: 'Fotoalbum', viewer: 'Fotovisare', pdfViewer: 'PDF-visare', code: 'QR-kod', download: 'Ladda ned',
    thumbnails: 'Miniatyrer', survey: 'Enkät', chooseFiles: 'Välj filer', dropFiles: 'Dra filer hit eller välj dem',
    removeFile: 'Ta bort {0}', cropTitle: 'Beskär bild', applyCrop: 'Tillämpa beskärning', startSlideshow: 'Starta bildspel',
    stopSlideshow: 'Stoppa bildspel', fullscreen: 'Öppna helskärm', exitFullscreen: 'Avsluta helskärm',
    selectFromSharePoint: 'Välj från SharePoint', selectFile: 'Välj en fil',
  },
  th: {
    album: 'อัลบั้มรูปภาพ', viewer: 'ตัวดูรูปภาพ', pdfViewer: 'ตัวดู PDF', code: 'รหัส QR', download: 'ดาวน์โหลด',
    thumbnails: 'ภาพขนาดย่อ', survey: 'แบบสำรวจ', chooseFiles: 'เลือกไฟล์', dropFiles: 'ลากไฟล์มาที่นี่หรือเลือกไฟล์',
    removeFile: 'นำ {0} ออก', cropTitle: 'ครอบตัดรูปภาพ', applyCrop: 'ใช้การครอบตัด', startSlideshow: 'เริ่มการนำเสนอภาพนิ่ง',
    stopSlideshow: 'หยุดการนำเสนอภาพนิ่ง', fullscreen: 'เข้าสู่โหมดเต็มหน้าจอ', exitFullscreen: 'ออกจากโหมดเต็มหน้าจอ',
    selectFromSharePoint: 'เลือกจาก SharePoint', selectFile: 'เลือกไฟล์',
  },
  tr: {
    album: 'Fotoğraf albümü', viewer: 'Fotoğraf görüntüleyici', pdfViewer: 'PDF görüntüleyici', code: 'QR kodu', download: 'İndir',
    thumbnails: 'Küçük resimler', survey: 'Anket', chooseFiles: 'Dosyaları seç', dropFiles: 'Dosyaları buraya sürükleyin veya seçin',
    removeFile: '{0} kaldır', cropTitle: 'Resmi kırp', applyCrop: 'Kırpmayı uygula', startSlideshow: 'Slayt gösterisini başlat',
    stopSlideshow: 'Slayt gösterisini durdur', fullscreen: 'Tam ekrana gir', exitFullscreen: 'Tam ekrandan çık',
    selectFromSharePoint: 'SharePoint’ten seç', selectFile: 'Dosya seç',
  },
  uk: {
    album: 'Фотоальбом', viewer: 'Переглядач фотографій', pdfViewer: 'Переглядач PDF', code: 'QR-код', download: 'Завантажити',
    thumbnails: 'Ескізи', survey: 'Опитування', chooseFiles: 'Вибрати файли', dropFiles: 'Перетягніть файли сюди або виберіть їх',
    removeFile: 'Видалити {0}', cropTitle: 'Обрізати зображення', applyCrop: 'Застосувати обрізання', startSlideshow: 'Почати показ слайдів',
    stopSlideshow: 'Зупинити показ слайдів', fullscreen: 'Увійти в повноекранний режим', exitFullscreen: 'Вийти з повноекранного режиму',
    selectFromSharePoint: 'Вибрати з SharePoint', selectFile: 'Вибрати файл',
  },
  vi: {
    album: 'Album ảnh', viewer: 'Trình xem ảnh', pdfViewer: 'Trình xem PDF', code: 'Mã QR', download: 'Tải xuống',
    thumbnails: 'Hình thu nhỏ', survey: 'Khảo sát', chooseFiles: 'Chọn tệp', dropFiles: 'Kéo tệp vào đây hoặc chọn tệp',
    removeFile: 'Xóa {0}', cropTitle: 'Cắt ảnh', applyCrop: 'Áp dụng cắt', startSlideshow: 'Bắt đầu trình chiếu',
    stopSlideshow: 'Dừng trình chiếu', fullscreen: 'Vào toàn màn hình', exitFullscreen: 'Thoát toàn màn hình',
    selectFromSharePoint: 'Chọn từ SharePoint', selectFile: 'Chọn tệp',
  },
  zh: {
    album: '照片相册', viewer: '照片查看器', pdfViewer: 'PDF 查看器', code: '二维码', download: '下载',
    thumbnails: '缩略图', survey: '调查', chooseFiles: '选择文件', dropFiles: '将文件拖到此处或选择文件',
    removeFile: '删除 {0}', cropTitle: '裁剪图像', applyCrop: '应用裁剪', startSlideshow: '开始幻灯片放映',
    stopSlideshow: '停止幻灯片放映', fullscreen: '进入全屏', exitFullscreen: '退出全屏',
    selectFromSharePoint: '从 SharePoint 选择', selectFile: '选择文件',
  },
};

/**
 * Completes namespaces introduced after the original locale bundles were
 * generated. Existing locale strings are reused wherever the concepts match;
 * explicit translations in a bundle remain the final source of truth.
 */
export const completeComponentStrings = (
  strings: ILibraryStrings,
  explicit: ExplicitStrings = {},
  locale = 'en',
): ILibraryStrings => {
  const common = strings.common;
  const worldMap = strings.worldMap;
  const compactCalendar = strings.compactCalendar;
  const richTextEditor = strings.richTextEditor;
  const colorPicker = strings.colorPicker;
  const dropzone = strings.dropzone;
  const iconPicker = strings.iconPicker ?? en.iconPicker!;
  const localeLabels = ADDITIONAL_LABELS[locale];

  const photoAlbum: IPhotoAlbumStrings = {
    ...en.photoAlbum!,
    album: localeLabels?.album ?? en.photoAlbum!.album,
    viewer: localeLabels?.viewer ?? en.photoAlbum!.viewer,
    thumbnails: localeLabels?.thumbnails ?? en.photoAlbum!.thumbnails,
    startSlideshow: localeLabels?.startSlideshow ?? en.photoAlbum!.startSlideshow,
    stopSlideshow: localeLabels?.stopSlideshow ?? en.photoAlbum!.stopSlideshow,
    fullscreen: localeLabels?.fullscreen ?? en.photoAlbum!.fullscreen,
    exitFullscreen: localeLabels?.exitFullscreen ?? en.photoAlbum!.exitFullscreen,
    empty: common.noData,
    previous: compactCalendar.previous,
    next: compactCalendar.next,
    close: common.close,
    zoomIn: worldMap.zoomIn,
    zoomOut: worldMap.zoomOut,
    resetZoom: worldMap.resetMap,
    loading: common.loadingMore,
    retry: common.retry,
    loadMore: common.loadingMore,
    controls: common.controlBar,
    ...(explicit.photoAlbum ?? {}),
  };

  const pdfViewer: IPdfViewerStrings = {
    ...en.pdfViewer!,
    viewer: localeLabels?.pdfViewer ?? en.pdfViewer!.viewer,
    controls: common.controlBar,
    loading: common.loading,
    loadError: common.error,
    noFile: common.noData,
    previousPage: compactCalendar.previous,
    nextPage: compactCalendar.next,
    zoomIn: worldMap.zoomIn,
    zoomOut: worldMap.zoomOut,
    resetZoom: worldMap.resetMap,
    ...(explicit.pdfViewer ?? {}),
  };

  const qrCode: IQRCodeStrings = {
    ...en.qrCode!,
    code: localeLabels?.code ?? en.qrCode!.code,
    download: localeLabels?.download ?? en.qrCode!.download,
    actions: common.moreActions,
    copy: colorPicker.copy,
    ...(explicit.qrCode ?? {}),
  };

  const listItemAttachments: IListItemAttachmentsStrings = {
    ...en.listItemAttachments!,
    deleteDialogCancel: common.cancel,
    loading: common.loading,
    empty: common.noData,
    ...(explicit.listItemAttachments ?? {}),
  };

  const listItemComments: IListItemCommentsStrings = {
    ...en.listItemComments!,
    deleteDialogCancel: common.cancel,
    loading: common.loading,
    loadingMore: common.loadingMore,
    ...(explicit.listItemComments ?? {}),
  };

  const detailsList: IDetailsListStrings = {
    ...en.detailsList!,
    list: common.items,
    listHeader: common.items,
    loading: common.loading,
    loadingMore: common.loadingMore,
    empty: common.noData,
    ...(explicit.detailsList ?? {}),
  };

  const textControl: ITextControlStrings = {
    ...en.textControl!,
    editor: richTextEditor.toolbarAriaLabel,
    toolbar: richTextEditor.toolbarAriaLabel,
    bold: richTextEditor.boldControlLabel,
    italic: richTextEditor.italicControlLabel,
    underline: richTextEditor.underlineControlLabel,
    strikethrough: richTextEditor.strikeControlLabel,
    link: richTextEditor.linkControlLabel,
    removeLink: richTextEditor.unlinkControlLabel,
    superscript: richTextEditor.superscriptControlLabel,
    subscript: richTextEditor.subscriptControlLabel,
    clearFormatting: richTextEditor.clearFormattingControlLabel,
    alignLeft: richTextEditor.alignLeftControlLabel,
    center: richTextEditor.alignCenterControlLabel,
    alignRight: richTextEditor.alignRightControlLabel,
    justify: richTextEditor.alignJustifyControlLabel,
    insertImage: richTextEditor.imageUploadControlLabel,
    fontColor: richTextEditor.colorPickerControlLabel,
    highlightColors: richTextEditor.highlightControlLabel,
    colorPalette: richTextEditor.colorPickerPalette,
    automatic: richTextEditor.fontFamilyDefaultLabel,
    noColor: richTextEditor.unsetColorControlLabel,
    apply: richTextEditor.colorPickerSave,
    textStyle: richTextEditor.toolbarAriaLabel,
    heading1: richTextEditor.h1ControlLabel,
    heading2: richTextEditor.h2ControlLabel,
    heading3: richTextEditor.h3ControlLabel,
    heading4: richTextEditor.h4ControlLabel,
    bulletedList: richTextEditor.bulletListControlLabel,
    numberedList: richTextEditor.orderedListControlLabel,
    insertTable: richTextEditor.tableInsertControlLabel,
    insertTableRowsOrColumns: richTextEditor.tableInsertControlLabel,
    deleteTableContent: richTextEditor.tableDeleteControlLabel,
    insertRowAbove: richTextEditor.tableAddRowBeforeControlLabel,
    insertRowBelow: richTextEditor.tableAddRowAfterControlLabel,
    insertColumnLeft: richTextEditor.tableAddColumnBeforeControlLabel,
    insertColumnRight: richTextEditor.tableAddColumnAfterControlLabel,
    deleteRow: richTextEditor.tableDeleteRowControlLabel,
    deleteColumn: richTextEditor.tableDeleteColumnControlLabel,
    deleteTable: richTextEditor.tableDeleteControlLabel,
    mergeSelectedCells: richTextEditor.tableMergeOrSplitCellControlLabel,
    firstRowHeader: richTextEditor.tableToggleHeaderRowControlLabel,
    firstColumnHeader: richTextEditor.tableToggleHeaderColumnControlLabel,
    tableAccessibility: richTextEditor.tableToggleHeaderRowControlLabel,
    linkAddress: richTextEditor.linkEditorInputLabel,
    openInNewTab: richTextEditor.linkEditorExternalLink,
    cancel: common.cancel,
    save: common.save,
    colorLabels: {
      ...en.textControl!.colorLabels,
      Red: colorPicker.red,
      Green: colorPicker.green,
      Blue: colorPicker.blue,
    },
    ...(explicit.textControl ?? {}),
  };

  const heatMap: IHeatMapStrings = {
    ...en.heatMap!,
    ...(explicit.heatMap ?? {}),
  };

  const progress: IProgressStrings = {
    ...en.progress!,
    ...(explicit.progress ?? {}),
  };

  const locationPicker: ILocationPickerStrings = {
    ...en.locationPicker!,
    loadingMapStyle: worldMap.loadingMapStyle,
    coordinates: worldMap.coordinates.replace(/:\s*$/, ''),
    cancel: common.cancel,
    ok: common.ok,
    ...(explicit.locationPicker ?? {}),
  };

  const survey: ISurveyStrings = {
    ...en.survey!,
    ariaLabel: localeLabels?.survey ?? common.items,
    chooseFiles: localeLabels?.chooseFiles ?? dropzone.dropHere,
    dropFiles: localeLabels?.dropFiles ?? dropzone.dragActive,
    removeFile: localeLabels?.removeFile ?? en.survey!.removeFile,
    noQuestions: common.noData,
    video: common.videoPlayer,
    ...(explicit.survey ?? {}),
  };

  const richTextEditorCrop: IRichTextEditorCropStrings = {
    ...en.richTextEditorCrop!,
    title: localeLabels?.cropTitle ?? en.richTextEditorCrop!.title,
    applyCrop: localeLabels?.applyCrop ?? en.richTextEditorCrop!.applyCrop,
    cancel: common.cancel,
    processing: common.loading,
    error: common.error,
    ...(explicit.richTextEditorCrop ?? {}),
  };

  const spFilePicker: ISPFilePickerStrings = {
    ...en.spFilePicker!,
    selectFromSharePoint: localeLabels?.selectFromSharePoint ?? en.spFilePicker!.selectFromSharePoint,
    selectFile: localeLabels?.selectFile ?? en.spFilePicker!.selectFile,
    ...(explicit.spFilePicker ?? {}),
  };

  const resolvedIconPicker: IIconPickerStrings = {
    ...iconPicker,
    allIcons: iconPicker.allIcons ?? iconPicker.allIconSets,
    ...(explicit.iconPicker ?? {}),
  };

  // People picker labels are semantically identical to the generic item picker
  // ("search", "no results", "loading", ...), so reuse the already-localised
  // item picker strings. This gives every locale native PeoplePicker labels
  // without duplicating translations per bundle.
  const itemPicker = strings.itemPicker;
  const peoplePicker: IPeoplePickerStrings = {
    ...en.peoplePicker!,
    placeholder: itemPicker?.placeholder ?? en.peoplePicker!.placeholder,
    noResultsFound: itemPicker?.noResultsFound ?? common.noData,
    searching: itemPicker?.searching ?? common.loading,
    loadingMore: itemPicker?.loadingMore ?? common.loadingMore,
    selectedItems: itemPicker?.selectedItems ?? common.items,
    searchItems: itemPicker?.searchItems ?? common.searchPlaceholder,
    retry: itemPicker?.retry ?? common.retry,
    clearSelection: itemPicker?.clearSelection ?? common.close,
    ...(explicit.peoplePicker ?? {}),
  };

  return {
    ...strings,
    common: {
      ...common,
      iconButton: common.iconButton ?? en.common.iconButton,
      oneTimePassword: common.oneTimePassword ?? en.common.oneTimePassword,
      step: common.step ?? en.common.step,
    },
    photoAlbum,
    pdfViewer,
    qrCode,
    listItemAttachments,
    listItemComments,
    detailsList,
    textControl,
    heatMap,
    progress,
    locationPicker,
    survey,
    richTextEditorCrop,
    spFilePicker,
    iconPicker: resolvedIconPicker,
    peoplePicker,
    spotlight: {
      ...strings.spotlight,
      actions: strings.spotlight.actions ?? common.moreActions,
    },
    placeholder: {
      ...en.placeholder!,
      ...(strings.placeholder ?? {}),
    },
  };
};
