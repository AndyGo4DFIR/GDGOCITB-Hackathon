import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Tab = 'Beranda' | 'Pengingat' | 'Chat' | 'Pembayaran' | 'Link';
type Message = { id: number; from: 'me' | 'lecturer'; text: string; time: string };
type Reminder = {
  id: string;
  title: string;
  category: 'Tugas' | 'Pembayaran' | 'KRS' | 'Konsultasi';
  date: string;
  time: string;
  completed: boolean;
};
type CalendarEvent = {
  id: string;
  title: string;
  category: Reminder['category'];
  date: string;
  time: string;
  completed: boolean;
};
type Lecturer = { name: string; course: string; color: string };
type ConsultationBooking = {
  lecturer: Lecturer;
  date: string;
  time: string;
};
type PaymentRecord = {
  amount: string;
  dueDate: string;
  paid: boolean;
  paidDate?: string;
};
type Language = 'id' | 'en' | 'zh' | 'ja' | 'ko';
type AgendaDetail = {
  category: Reminder['category'];
  color: string;
  date: string;
  day: string;
  month: string;
  title: string;
  detail: string;
  description: string;
};

const COLORS = {
  navy: '#17324D',
  blue: '#2F80ED',
  blueLight: '#EEF5FF',
  green: '#27A17A',
  greenLight: '#EAF8F3',
  orange: '#F2994A',
  orangeLight: '#FFF4E8',
  red: '#EB5757',
  redLight: '#FFF0F0',
  text: '#1F2937',
  muted: '#6B7280',
  line: '#E8EDF3',
  background: '#F5F7FB',
  white: '#FFFFFF',
};

const lecturers: Lecturer[] = [
  { name: 'Dr. J. Pratama', course: 'Mobile Programming', color: '#2F80ED' },
  { name: 'Sari Wijaya, M.Kom', course: 'Data Structures', color: '#27A17A' },
  { name: 'R. Kurniawan', course: 'Database Systems', color: '#F2994A' },
];

const portalLinks = [
  { id: 'portal', title: 'My Portal', subtitleKey: 'portalMy', icon: 'P', color: '#2F80ED', url: 'https://myportal.uib.ac.id' },
  { id: 'elearning', title: 'UIB E-learning', subtitleKey: 'portalElearning', icon: 'E', color: '#27A17A', url: 'https://elearning.uib.ac.id' },
  { id: 'library', title: 'UIB Library', subtitleKey: 'portalLibrary', icon: 'L', color: '#F2994A', url: 'https://library.uib.ac.id' },
  { id: 'website', title: 'UIB Website', subtitleKey: 'portalWebsite', icon: 'W', color: '#9B51E0', url: 'https://www.uib.ac.id' },
];

const initialMessagesByLecturer: Record<string, Message[]> = {
  'Dr. J. Pratama': [
    { id: 1, from: 'lecturer', text: 'Selamat siang, ada yang bisa saya bantu?', time: '09:40' },
    { id: 2, from: 'me', text: 'Pak, saya ingin konsultasi mengenai tugas Mobile Programming.', time: '09:42' },
    { id: 3, from: 'lecturer', text: 'Silakan pilih salah satu jadwal konsultasi di aplikasi.', time: '09:45' },
  ],
  'Sari Wijaya, M.Kom': [
    { id: 11, from: 'lecturer', text: 'Halo Jefri, tugas Struktur Data sudah dapat dibicarakan.', time: '08:15' },
  ],
  'R. Kurniawan': [
    { id: 21, from: 'me', text: 'Pak, saya sudah mengumpulkan ERD final.', time: 'Kemarin' },
    { id: 22, from: 'lecturer', text: 'Baik Jefri, saya akan segera meninjaunya.', time: 'Kemarin' },
  ],
};

function dateInputOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function reminderDateTime(date: string, time: string): Date | null {
  const dateMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timeMatch = time.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!dateMatch || !timeMatch) return null;

  const [year, month, day] = dateMatch.slice(1).map(Number);
  const [hour, minute] = timeMatch.slice(1).map(Number);
  const parsed = new Date(year, month - 1, day, hour, minute);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) return null;
  return parsed;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const translations: Record<Language, Record<string, string>> = {
  id: {
    settings: 'Pengaturan', language: 'Bahasa', profile: 'Profil',
    login: 'Masuk ke UIB-One', studentId: 'NIM / ID Mahasiswa',
    password: 'Kata Sandi', home: 'Beranda', chat: 'Chat',
    reminders: 'Pengingat',
    payment: 'Pembayaran', link: 'Link', agenda: 'Agenda Akademik',
    seeAll: 'Lihat semua', consultation: 'Konsultasi',
    studentRole: 'Mahasiswa UIB', nim: 'NIM', studyProgram: 'Program Studi',
    semester: 'Semester', email: 'Email', logout: 'Keluar dari Akun',
    lecturerRole: 'Dosen UIB', course: 'Mata Kuliah', room: 'Ruang',
    consultationTime: 'Jam Konsultasi', close: 'Tutup', activeSchedule: 'Jadwal Aktif',
    cancel: 'Batalkan', chooseLecturer: 'Pilih dosen', dateTime: 'Tanggal dan waktu',
    quickTime: 'Atau pilih waktu cepat', addSchedule: 'Tambah Jadwal',
    active: 'Aktif', tapProfile: 'Ketuk untuk profil', chatTitle: 'Chat Akademik',
    chatSubtitle: 'Chat demo lokal; pesan tersimpan di perangkat ini',
    chatPlaceholder: 'Tulis pesan akademik...', now: 'Sekarang',
    goodMorning: 'Selamat pagi', goodAfternoon: 'Selamat siang',
    goodEvening: 'Selamat sore', goodNight: 'Selamat malam',
    paymentDeadline: 'Pembayaran Semester', paymentAlert: 'Tenggat 30 Nov · Rp4.800.000 belum lunas',
    todaySummary: 'Ringkasan Hari Ini', upcomingTasks: 'Tugas mendatang',
    lecturerMessages: 'Pesan dosen', quickAccess: 'Akses Cepat',
    chatLecturer: 'Chat Dosen', paymentButton: 'Pembayaran', portal: 'Portal UIB',
    allAgenda: 'Semua Agenda', taskCategory: 'Tugas', consultationCategory: 'Konsultasi',
    information: 'Informasi', noAgenda: 'Belum ada agenda', paymentsTitle: 'Pembayaran',
    paymentsSubtitle: 'Status pembayaran semester aktif', unpaid: 'Belum Lunas',
    paid: 'Sudah Dibayar', due: 'Tenggat pembayaran 30 November 2026',
    billDetails: 'Rincian Tagihan', total: 'Total', recordPayment: 'Catat Pembayaran (Demo)',
    cancelPayment: 'Batalkan Status Bayar (Demo)', linksTitle: 'Portal UIB',
    linksSubtitle: 'Semua tautan penting dalam satu tempat', done: 'Selesai',
    demo: 'Mode demo: isi data apa pun; akun UIB tidak diverifikasi.', signIn: 'Masuk',
    loginRequired: 'Lengkapi kolom berikut sebelum masuk: {fields}.',
    studentIdPlaceholder: 'Contoh: 2211001', passwordPlaceholder: 'Masukkan kata sandi',
    oddSemester: 'Semester Ganjil 2026/2027', developmentFee: 'Sumbangan Pengembangan',
    sppFee: 'SPP Semester', practicumFee: 'Biaya Praktikum',
    paidDatePrefix: 'Pembayaran tercatat pada',
    portalMy: 'Pembayaran, KRS, dan akademik',
    portalElearning: 'Materi dan tugas kuliah',
    portalSia: 'Informasi akademik mahasiswa',
    portalLibrary: 'Koleksi dan layanan perpustakaan',
    portalWebsite: 'Berita dan informasi kampus',
    demoMode: 'Mode prototype · data demo tersimpan di perangkat ini',
    demoStorageLoadFailed: 'Sebagian data demo lokal tidak dapat dimuat.',
    demoStorageSaveFailed: 'Perubahan demo tidak dapat disimpan di perangkat.',
    externalLinkFailed: 'Tautan tidak dapat dibuka. Coba buka alamatnya melalui browser.',
    feeAmount: 'Jumlah tagihan (Rp)', feeDueDate: 'Tanggal jatuh tempo',
    editFeeDetails: 'Ubah data tagihan', saveFeeDetails: 'Simpan data tagihan',
    daysRemaining: 'Sisa {days} hari', dueToday: 'Jatuh tempo hari ini',
    overdueBy: 'Terlambat {days} hari', openPaymentPortal: 'Buka portal pembayaran UIB',
    invalidFeeDetails: 'Masukkan jumlah positif dan tanggal dengan format YYYY-MM-DD.',
    consultationAddedToCalendar: 'Permintaan demo ditambahkan ke kalender di dalam aplikasi.',
    consultationDemoNote: 'Demo lokal: booking tidak dikirim ke dosen dan hanya tersimpan di perangkat ini.',
    bookingInvalid: 'Pilih tanggal dan waktu konsultasi yang valid di masa depan.',
    addReminder: 'Tambah Pengingat',
    noReminders: 'Belum ada pengingat. Tambahkan tugas atau tenggat penting.',
    reminderTitle: 'Judul pengingat', category: 'Kategori', date: 'Tanggal',
    time: 'Waktu', saveReminder: 'Simpan Pengingat', markComplete: 'Tandai selesai',
    markIncomplete: 'Tandai belum selesai', deleteReminder: 'Hapus',
    reminderDemoNote: 'Kelola tenggat tugas, pembayaran, KRS, dan konsultasi.',
    reminderCreateHint: 'Atur jenis, tanggal, dan waktu pengingat.',
    invalidReminderTitle: 'Pengingat tidak valid',
    invalidReminderDetails: 'Isi judul, tanggal (YYYY-MM-DD), dan waktu (HH:MM) dengan benar.',
    reminderMustBeFuture: 'Tanggal dan waktu pengingat harus di masa depan.',
    reminderStorageLoadFailed: 'Pengingat lokal tidak dapat dimuat. Data demo sementara digunakan.',
    reminderStorageSaveFailed: 'Pengingat tetap terlihat saat ini, tetapi gagal disimpan untuk sesi berikutnya.',
    calendar: 'Kalender', openCalendar: 'Buka Kalender',
    calendarHint: 'Kalender menampilkan pengingat dan jadwal konsultasi lokal.',
    previousMonth: 'Bulan sebelumnya', nextMonth: 'Bulan berikutnya',
    calendarEvents: 'agenda', noEventsForDate: 'Tidak ada agenda pada tanggal ini.',
    categoryTask: 'Tugas', categoryPayment: 'Pembayaran',
    categoryKrs: 'KRS', categoryConsultation: 'Konsultasi',
  },
  en: {
    settings: 'Settings', language: 'Language', profile: 'Profile',
    login: 'Sign in to UIB-One', studentId: 'Student ID',
    password: 'Password', home: 'Home', chat: 'Chat',
    reminders: 'Reminders',
    payment: 'Payments', link: 'Links', agenda: 'Academic Agenda',
    seeAll: 'See all', consultation: 'Consultation',
    studentRole: 'UIB Student', nim: 'Student ID', studyProgram: 'Study Program',
    semester: 'Semester', email: 'Email', logout: 'Sign Out',
    lecturerRole: 'UIB Lecturer', course: 'Course', room: 'Room',
    consultationTime: 'Consultation Hours', close: 'Close', activeSchedule: 'Active Schedule',
    cancel: 'Cancel', chooseLecturer: 'Choose lecturer', dateTime: 'Date and time',
    quickTime: 'Or choose a quick time', addSchedule: 'Add Schedule',
    active: 'Active', tapProfile: 'Tap for profile', chatTitle: 'Academic Chat',
    chatSubtitle: 'Local demo chat; messages stay on this device',
    chatPlaceholder: 'Write an academic message...', now: 'Now',
    goodMorning: 'Good morning', goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening', goodNight: 'Good night',
    paymentDeadline: 'Semester Payment', paymentAlert: 'Due 30 Nov · Rp4.800.000 unpaid',
    todaySummary: "Today's Summary", upcomingTasks: 'Upcoming assignments',
    lecturerMessages: 'Lecturer messages', quickAccess: 'Quick Access',
    chatLecturer: 'Lecturer Chat', paymentButton: 'Payments', portal: 'UIB Portal',
    allAgenda: 'All Agenda', taskCategory: 'Tasks', consultationCategory: 'Consultations',
    information: 'Information', noAgenda: 'No agenda', paymentsTitle: 'Payments',
    paymentsSubtitle: 'Current semester payment status', unpaid: 'Unpaid',
    paid: 'Paid', due: 'Due 30 November 2026',
    billDetails: 'Bill Details', total: 'Total', recordPayment: 'Record Payment (Demo)',
    cancelPayment: 'Cancel Payment Status (Demo)', linksTitle: 'UIB Portal',
    linksSubtitle: 'All important campus links in one place', done: 'Done',
    demo: 'Demo mode: enter anything; UIB accounts are not verified.', signIn: 'Sign In',
    loginRequired: 'Complete these fields before signing in: {fields}.',
    studentIdPlaceholder: 'Example: 2211001', passwordPlaceholder: 'Enter password',
    oddSemester: 'Odd Semester 2026/2027', developmentFee: 'Development Contribution',
    sppFee: 'Semester Tuition Fee', practicumFee: 'Practicum Fee',
    paidDatePrefix: 'Payment recorded on',
    portalMy: 'Payments, KRS, and academic services',
    portalElearning: 'Course materials and assignments',
    portalSia: 'Student academic information',
    portalLibrary: 'Library collections and services',
    portalWebsite: 'Campus news and information',
    demoMode: 'Prototype mode · demo data is stored on this device',
    demoStorageLoadFailed: 'Some local demo data could not be loaded.',
    demoStorageSaveFailed: 'Demo changes could not be saved on this device.',
    externalLinkFailed: 'The link could not be opened. Try opening it in your browser.',
    feeAmount: 'Fee amount (IDR)', feeDueDate: 'Due date',
    editFeeDetails: 'Edit fee details', saveFeeDetails: 'Save fee details',
    daysRemaining: '{days} days remaining', dueToday: 'Due today',
    overdueBy: '{days} days overdue', openPaymentPortal: 'Open UIB payment portal',
    invalidFeeDetails: 'Enter a positive amount and a date in YYYY-MM-DD format.',
    consultationAddedToCalendar: 'Demo request added to the in-app calendar.',
    consultationDemoNote: 'Local demo: bookings are not sent to lecturers and stay on this device.',
    bookingInvalid: 'Choose a valid consultation date and time in the future.',
    addReminder: 'Add Reminder',
    noReminders: 'No reminders yet. Add an assignment or important deadline.',
    reminderTitle: 'Reminder title', category: 'Category', date: 'Date',
    time: 'Time', saveReminder: 'Save Reminder', markComplete: 'Mark complete',
    markIncomplete: 'Mark incomplete', deleteReminder: 'Delete',
    reminderDemoNote: 'Manage assignment, payment, registration, and consultation deadlines.',
    reminderCreateHint: 'Choose a category, date, and time for your reminder.',
    invalidReminderTitle: 'Invalid reminder',
    invalidReminderDetails: 'Enter a title, date (YYYY-MM-DD), and time (HH:MM).',
    reminderMustBeFuture: 'The reminder date and time must be in the future.',
    reminderStorageLoadFailed: 'Local reminders could not be loaded. Temporary demo data is being used.',
    reminderStorageSaveFailed: 'The reminder is visible now, but could not be saved for the next session.',
    calendar: 'Calendar', openCalendar: 'Open Calendar',
    calendarHint: 'The calendar shows local reminders and consultation bookings.',
    previousMonth: 'Previous month', nextMonth: 'Next month',
    calendarEvents: 'events', noEventsForDate: 'No events on this date.',
    categoryTask: 'Assignment', categoryPayment: 'Payment',
    categoryKrs: 'Course Registration', categoryConsultation: 'Consultation',
  },
  zh: {
    settings: '设置', language: '语言', profile: '个人资料',
    login: '登录 UIB-One', studentId: '学生编号',
    password: '密码', home: '首页', chat: '聊天',
    reminders: '提醒',
    payment: '付款', link: '链接', agenda: '学术日程',
    seeAll: '查看全部', consultation: '咨询',
    studentRole: 'UIB 学生', nim: '学生编号', studyProgram: '学习项目',
    semester: '学期', email: '电子邮件', logout: '退出账户',
    lecturerRole: 'UIB讲师', course: '课程', room: '教室',
    consultationTime: '咨询时间', close: '关闭', activeSchedule: '有效预约',
    cancel: '取消', chooseLecturer: '选择讲师', dateTime: '日期和时间',
    quickTime: '或选择快捷时间', addSchedule: '添加日程',
    active: '在线', tapProfile: '点击查看资料', chatTitle: '学术聊天',
    chatSubtitle: '本地演示聊天；消息保存在此设备', chatPlaceholder: '输入学术消息...',
    now: '刚刚', goodMorning: '早上好', goodAfternoon: '下午好',
    goodEvening: '晚上好', goodNight: '晚安',
    paymentDeadline: '学期付款', paymentAlert: '30日到期 · Rp4.800.000 尚未支付',
    todaySummary: '今日摘要', upcomingTasks: '待完成作业',
    lecturerMessages: '讲师消息', quickAccess: '快捷入口',
    chatLecturer: '讲师聊天', paymentButton: '付款', portal: 'UIB门户',
    allAgenda: '全部日程', taskCategory: '作业', consultationCategory: '咨询',
    information: '信息', noAgenda: '暂无日程', paymentsTitle: '付款',
    paymentsSubtitle: '当前学期付款状态', unpaid: '未付款', paid: '已付款',
    due: '付款截止日期为2026年11月30日', billDetails: '账单明细',
    total: '总计', recordPayment: '记录付款（演示）', cancelPayment: '取消付款状态（演示）',
    linksTitle: 'UIB门户', linksSubtitle: '在一个位置查看所有重要校园链接',
    done: '完成', demo: '演示模式：可输入任意内容；不会验证UIB账户。', signIn: '登录',
    loginRequired: '登录前请填写以下内容：{fields}。',
    studentIdPlaceholder: '例如：2211001', passwordPlaceholder: '输入密码',
    oddSemester: '2026/2027 第一学期', developmentFee: '发展捐款',
    sppFee: '学期学费', practicumFee: '实践课程费',
    paidDatePrefix: '付款记录于',
    portalMy: '付款、课程注册和学术服务',
    portalElearning: '课程资料和作业',
    portalSia: '学生学术信息',
    portalLibrary: '图书馆馆藏与服务',
    portalWebsite: '校园新闻和信息',
    demoMode: '原型演示 · 演示数据保存在此设备',
    demoStorageLoadFailed: '部分本地演示数据无法加载。',
    demoStorageSaveFailed: '演示数据更改无法保存在此设备。',
    externalLinkFailed: '无法打开链接，请尝试在浏览器中打开。',
    feeAmount: '费用金额（印尼盾）', feeDueDate: '到期日',
    editFeeDetails: '编辑费用信息', saveFeeDetails: '保存费用信息',
    daysRemaining: '剩余{days}天', dueToday: '今天到期',
    overdueBy: '已逾期{days}天', openPaymentPortal: '打开UIB缴费门户',
    invalidFeeDetails: '请输入正数金额和YYYY-MM-DD格式的日期。',
    consultationAddedToCalendar: '演示预约已添加到应用日历。',
    consultationDemoNote: '本地演示：预约不会发送给讲师，仅保存在此设备。',
    bookingInvalid: '请选择有效的未来咨询日期和时间。',
    addReminder: '添加提醒',
    noReminders: '暂无提醒。添加作业或重要截止日期。',
    reminderTitle: '提醒标题', category: '类别', date: '日期',
    time: '时间', saveReminder: '保存提醒', markComplete: '标记为完成',
    markIncomplete: '标记为未完成', deleteReminder: '删除',
    reminderDemoNote: '管理作业、付款、选课和咨询的截止日期。',
    reminderCreateHint: '选择提醒类别、日期和时间。',
    invalidReminderTitle: '提醒无效', invalidReminderDetails: '请填写标题、日期（YYYY-MM-DD）和时间（HH:MM）。',
    reminderMustBeFuture: '提醒日期和时间必须设置为未来。',
    reminderStorageLoadFailed: '无法加载本地提醒。当前使用临时演示数据。',
    reminderStorageSaveFailed: '提醒当前可见，但无法保存到下次使用。',
    calendar: '日历', openCalendar: '打开日历',
    calendarHint: '日历显示本地提醒和咨询预约。',
    previousMonth: '上个月', nextMonth: '下个月',
    calendarEvents: '个日程', noEventsForDate: '此日期没有日程。',
    categoryTask: '作业', categoryPayment: '付款', categoryKrs: '课程注册',
    categoryConsultation: '咨询',
  },
  ja: {
    settings: '設定', language: '言語', profile: 'プロフィール',
    login: 'UIB-Oneにログイン', studentId: '学生番号',
    password: 'パスワード', home: 'ホーム', chat: 'チャット',
    reminders: 'リマインダー',
    payment: '支払い', link: 'リンク', agenda: '学業予定',
    seeAll: 'すべて表示', consultation: '相談',
    studentRole: 'UIB学生', nim: '学生番号', studyProgram: '専攻',
    semester: '学期', email: 'メール', logout: 'ログアウト',
    lecturerRole: 'UIB講師', course: '科目', room: '教室',
    consultationTime: '相談時間', close: '閉じる', activeSchedule: '予約済み日程',
    cancel: 'キャンセル', chooseLecturer: '講師を選択', dateTime: '日付と時間',
    quickTime: 'または時間を選択', addSchedule: '予定を追加',
    active: 'オンライン', tapProfile: 'タップしてプロフィール表示', chatTitle: '学術チャット',
    chatSubtitle: 'ローカルデモチャット · メッセージはこの端末に保存されます', chatPlaceholder: '学術的なメッセージを入力...',
    now: 'たった今', goodMorning: 'おはようございます', goodAfternoon: 'こんにちは',
    goodEvening: 'こんばんは', goodNight: 'おやすみなさい',
    paymentDeadline: '学期費の支払い', paymentAlert: '11月30日まで · Rp4.800.000 未払い',
    todaySummary: '今日の概要', upcomingTasks: '提出予定の課題',
    lecturerMessages: '講師からのメッセージ', quickAccess: 'クイックアクセス',
    chatLecturer: '講師チャット', paymentButton: '支払い', portal: 'UIBポータル',
    allAgenda: 'すべての予定', taskCategory: '課題', consultationCategory: '相談',
    information: '情報', noAgenda: '予定はありません', paymentsTitle: '支払い',
    paymentsSubtitle: '現在の学期の支払い状況', unpaid: '未払い', paid: '支払い済み',
    due: '支払期限：2026年11月30日', billDetails: '請求明細',
    total: '合計', recordPayment: '支払いを記録（デモ）', cancelPayment: '支払い状態を取り消す（デモ）',
    linksTitle: 'UIBポータル', linksSubtitle: '重要なキャンパスリンクを一か所にまとめます',
    done: '完了', demo: 'デモモード：任意の内容で続行できます。UIBアカウントの認証は行いません。', signIn: 'ログイン',
    loginRequired: 'ログインする前に次の項目を入力してください：{fields}。',
    studentIdPlaceholder: '例：2211001', passwordPlaceholder: 'パスワードを入力',
    oddSemester: '2026/2027年 前期', developmentFee: '発展拠出金',
    sppFee: '学期授業料', practicumFee: '実習費',
    paidDatePrefix: '支払い記録日',
    portalMy: '支払い、履修登録、学業情報',
    portalElearning: '授業資料と課題',
    portalSia: '学生の学業情報',
    portalLibrary: '図書館の資料とサービス',
    portalWebsite: 'キャンパスニュースと情報',
    demoMode: 'プロトタイプ · デモデータはこの端末に保存されます',
    demoStorageLoadFailed: '一部のローカルデモデータを読み込めませんでした。',
    demoStorageSaveFailed: 'デモデータをこの端末に保存できませんでした。',
    externalLinkFailed: 'リンクを開けません。ブラウザーから開いてください。',
    feeAmount: '請求額（ルピア）', feeDueDate: '支払期限',
    editFeeDetails: '請求情報を編集', saveFeeDetails: '請求情報を保存',
    daysRemaining: 'あと{days}日', dueToday: '本日が期限',
    overdueBy: '{days}日超過', openPaymentPortal: 'UIB支払いポータルを開く',
    invalidFeeDetails: '正の金額とYYYY-MM-DD形式の日付を入力してください。',
    consultationAddedToCalendar: 'デモ予約をアプリ内カレンダーに追加しました。',
    consultationDemoNote: 'ローカルデモ：予約は講師に送信されず、この端末にのみ保存されます。',
    bookingInvalid: '未来の有効な相談日時を選択してください。',
    addReminder: 'リマインダーを追加',
    noReminders: 'リマインダーはありません。課題や期限を追加してください。',
    reminderTitle: 'リマインダー名', category: 'カテゴリ', date: '日付',
    time: '時間', saveReminder: '保存', markComplete: '完了にする',
    markIncomplete: '未完了に戻す', deleteReminder: '削除',
    reminderDemoNote: '課題、支払い、履修登録、相談の期限を管理します。',
    reminderCreateHint: 'リマインダーのカテゴリ、日付、時間を設定します。',
    invalidReminderTitle: 'リマインダーが無効です',
    invalidReminderDetails: 'タイトル、日付（YYYY-MM-DD）、時間（HH:MM）を入力してください。',
    reminderMustBeFuture: 'リマインダーの日時は未来に設定してください。',
    reminderStorageLoadFailed: 'ローカルのリマインダーを読み込めません。デモデータを使用します。',
    reminderStorageSaveFailed: 'リマインダーは表示されていますが、次回用に保存できませんでした。',
    calendar: 'カレンダー', openCalendar: 'カレンダーを開く',
    calendarHint: 'カレンダーにはローカルのリマインダーと相談予約が表示されます。',
    previousMonth: '前月', nextMonth: '翌月',
    calendarEvents: '件の予定', noEventsForDate: 'この日の予定はありません。',
    categoryTask: '課題', categoryPayment: '支払い', categoryKrs: '履修登録',
    categoryConsultation: '相談',
  },
  ko: {
    settings: '설정', language: '언어', profile: '프로필',
    login: 'UIB-One 로그인', studentId: '학번',
    password: '비밀번호', home: '홈', chat: '채팅',
    reminders: '알림',
    payment: '결제', link: '링크', agenda: '학사 일정',
    seeAll: '전체 보기', consultation: '상담',
    studentRole: 'UIB 학생', nim: '학번', studyProgram: '전공',
    semester: '학기', email: '이메일', logout: '로그아웃',
    lecturerRole: 'UIB 교수', course: '과목', room: '강의실',
    consultationTime: '상담 시간', close: '닫기', activeSchedule: '예약된 일정',
    cancel: '취소', chooseLecturer: '교수 선택', dateTime: '날짜 및 시간',
    quickTime: '또는 빠른 시간 선택', addSchedule: '일정 추가',
    active: '활성', tapProfile: '탭하여 프로필 보기', chatTitle: '학술 채팅',
    chatSubtitle: '로컬 데모 채팅 · 메시지는 이 기기에 저장됩니다', chatPlaceholder: '학술 메시지를 입력하세요...',
    now: '방금', goodMorning: '좋은 아침입니다', goodAfternoon: '안녕하세요',
    goodEvening: '좋은 저녁입니다', goodNight: '안녕히 주무세요',
    paymentDeadline: '학기 등록금', paymentAlert: '11월 30일 마감 · Rp4.800.000 미납',
    todaySummary: '오늘의 요약', upcomingTasks: '다가오는 과제',
    lecturerMessages: '교수 메시지', quickAccess: '빠른 실행',
    chatLecturer: '교수 채팅', paymentButton: '결제', portal: 'UIB 포털',
    allAgenda: '전체 일정', taskCategory: '과제', consultationCategory: '상담',
    information: '정보', noAgenda: '일정 없음', paymentsTitle: '결제',
    paymentsSubtitle: '현재 학기 결제 상태', unpaid: '미납', paid: '납부 완료',
    due: '납부 마감일: 2026년 11월 30일', billDetails: '청구 내역',
    total: '합계', recordPayment: '결제 기록(데모)', cancelPayment: '결제 상태 취소(데모)',
    linksTitle: 'UIB 포털', linksSubtitle: '중요한 캠퍼스 링크를 한곳에서 확인',
    done: '완료', demo: '데모 모드: 아무 내용이나 입력하세요. UIB 계정을 확인하지 않습니다.', signIn: '로그인',
    loginRequired: '로그인하기 전에 다음 항목을 입력하세요: {fields}.',
    studentIdPlaceholder: '예: 2211001', passwordPlaceholder: '비밀번호 입력',
    oddSemester: '2026/2027학년도 1학기', developmentFee: '발전기여금',
    sppFee: '학기 등록금', practicumFee: '실습비',
    paidDatePrefix: '결제 기록 날짜',
    portalMy: '결제, 수강신청 및 학사 서비스',
    portalElearning: '강의 자료 및 과제',
    portalSia: '학생 학사 정보',
    portalLibrary: '도서관 자료 및 서비스',
    portalWebsite: '캠퍼스 뉴스 및 정보',
    demoMode: '프로토타입 · 데모 데이터는 이 기기에 저장됩니다',
    demoStorageLoadFailed: '일부 로컬 데모 데이터를 불러오지 못했습니다.',
    demoStorageSaveFailed: '데모 변경 사항을 이 기기에 저장하지 못했습니다.',
    externalLinkFailed: '링크를 열 수 없습니다. 브라우저에서 열어 보세요.',
    feeAmount: '청구 금액(IDR)', feeDueDate: '납부 기한',
    editFeeDetails: '청구 정보 수정', saveFeeDetails: '청구 정보 저장',
    daysRemaining: '{days}일 남음', dueToday: '오늘 마감',
    overdueBy: '{days}일 연체', openPaymentPortal: 'UIB 결제 포털 열기',
    invalidFeeDetails: '양수 금액과 YYYY-MM-DD 형식의 날짜를 입력하세요.',
    consultationAddedToCalendar: '데모 예약을 앱 내 캘린더에 추가했습니다.',
    consultationDemoNote: '로컬 데모: 예약은 교수에게 전송되지 않고 이 기기에만 저장됩니다.',
    bookingInvalid: '유효한 미래 상담 날짜와 시간을 선택하세요.',
    addReminder: '알림 추가',
    noReminders: '알림이 없습니다. 과제나 중요한 마감일을 추가하세요.',
    reminderTitle: '알림 제목', category: '분류', date: '날짜',
    time: '시간', saveReminder: '알림 저장', markComplete: '완료로 표시',
    markIncomplete: '미완료로 표시', deleteReminder: '삭제',
    reminderDemoNote: '과제, 결제, 수강 신청 및 상담 마감일을 관리하세요.',
    reminderCreateHint: '알림 분류, 날짜와 시간을 설정하세요.',
    invalidReminderTitle: '잘못된 알림',
    invalidReminderDetails: '제목, 날짜(YYYY-MM-DD), 시간(HH:MM)을 입력하세요.',
    reminderMustBeFuture: '알림 날짜와 시간은 미래여야 합니다.',
    reminderStorageLoadFailed: '저장된 알림을 불러오지 못했습니다. 데모 데이터를 사용합니다.',
    reminderStorageSaveFailed: '알림은 표시되지만 다음 사용을 위해 저장하지 못했습니다.',
    calendar: '캘린더', openCalendar: '캘린더 열기',
    calendarHint: '캘린더에 로컬 알림과 상담 예약이 표시됩니다.',
    previousMonth: '이전 달', nextMonth: '다음 달',
    calendarEvents: '개 일정', noEventsForDate: '이 날짜에는 일정이 없습니다.',
    categoryTask: '과제', categoryPayment: '결제', categoryKrs: '수강 신청',
    categoryConsultation: '상담',
  },
};

const languageOptions: { value: Language; label: string }[] = [
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: 'Mandarin / 中文' },
  { value: 'ja', label: 'Japanese / 日本語' },
  { value: 'ko', label: 'Korean / 한국어' },
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('Beranda');
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>(() => [
    {
      id: 'demo-assignment',
      title: 'Kumpulkan laporan Mobile Programming',
      category: 'Tugas',
      date: dateInputOffset(10),
      time: '09:00',
      completed: false,
    },
    {
      id: 'demo-payment',
      title: 'Bayar biaya semester',
      category: 'Pembayaran',
      date: dateInputOffset(14),
      time: '08:00',
      completed: false,
    },
  ]);
  const [remindersLoaded, setRemindersLoaded] = useState(false);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [lastReadLoaded, setLastReadLoaded] = useState(false);
  const [paymentLoaded, setPaymentLoaded] = useState(false);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderCategory, setReminderCategory] = useState<Reminder['category']>('Tugas');
  const [reminderDate, setReminderDate] = useState(dateInputOffset(1));
  const [reminderTime, setReminderTime] = useState('09:00');
  const [language, setLanguage] = useState<Language>('id');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState(lecturers[0]);
  const [selectedSlot, setSelectedSlot] = useState('10:00');
  const [customDate, setCustomDate] = useState(() => dateInputOffset(2));
  const [customTime, setCustomTime] = useState('10:00');
  const [consultationBookings, setConsultationBookings] = useState<ConsultationBooking[]>([]);
  const [paymentRecord, setPaymentRecord] = useState<PaymentRecord>({
    amount: '4800000',
    dueDate: dateInputOffset(3),
    paid: false,
  });
  const [selectedChat, setSelectedChat] = useState(0);
  const [lastReadMessageIds, setLastReadMessageIds] = useState<Record<string, number>>({});
  const [chatDraft, setChatDraft] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [lecturerProfileOpen, setLecturerProfileOpen] = useState(false);
  const [messagesByLecturer, setMessagesByLecturer] = useState(initialMessagesByLecturer);
  const messages = messagesByLecturer[lecturers[selectedChat].name] ?? [];
  const unreadMessageCount = Object.entries(messagesByLecturer).reduce((total, [lecturerName, thread]) =>
    total + thread.filter((message) =>
      message.from === 'lecturer' && message.id > (lastReadMessageIds[lecturerName] ?? 0)
    ).length,
  0);
  const t = (key: string) => translations[language][key] ?? key;
  const handleLogin = () => {
    const missingFields: string[] = [];
    if (!studentId.trim()) missingFields.push(t('studentId'));
    if (!password.trim()) missingFields.push(t('password'));
    if (missingFields.length > 0) {
      Alert.alert(
        t('login'),
        t('loginRequired').replace('{fields}', missingFields.join(', '))
      );
      return;
    }
    setIsLoggedIn(true);
  };

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return t('goodMorning');
    if (hour < 15) return t('goodAfternoon');
    if (hour < 18) return t('goodEvening');
    return t('goodNight');
  }, [language]);

  useEffect(() => {
    AsyncStorage.getItem('uib-one-reminders')
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored) as Reminder[];
          if (Array.isArray(parsed)) setReminders(parsed);
        }
      })
      .catch((error: unknown) => {
        console.error('Gagal memuat data pengingat tersimpan.', error);
        Alert.alert(t('reminders'), t('reminderStorageLoadFailed'));
      })
      .finally(() => setRemindersLoaded(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('uib-one-consultation-bookings')
      .then((stored) => {
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (!Array.isArray(parsed)) throw new Error('Data booking tidak valid.');
          setConsultationBookings(parsed as ConsultationBooking[]);
        }
      })
      .catch((error: unknown) => {
        console.error('Gagal memuat booking konsultasi lokal.', error);
        Alert.alert(t('reminders'), t('demoStorageLoadFailed'));
      })
      .finally(() => setBookingsLoaded(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('uib-one-chat-messages')
      .then((stored) => {
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Data chat tidak valid.');
          }
          setMessagesByLecturer(parsed as Record<string, Message[]>);
        }
      })
      .catch((error: unknown) => {
        console.error('Gagal memuat chat lokal.', error);
        Alert.alert(t('chatTitle'), t('demoStorageLoadFailed'));
      })
      .finally(() => setMessagesLoaded(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('uib-one-chat-last-read')
      .then((stored) => {
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Data status chat tidak valid.');
          }
          setLastReadMessageIds(parsed as Record<string, number>);
        }
      })
      .catch((error: unknown) => {
        console.error('Gagal memuat status baca chat lokal.', error);
        Alert.alert(t('chatTitle'), t('demoStorageLoadFailed'));
      })
      .finally(() => setLastReadLoaded(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('uib-one-payment-record')
      .then((stored) => {
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (
            !parsed ||
            typeof parsed !== 'object' ||
            typeof (parsed as PaymentRecord).amount !== 'string' ||
            typeof (parsed as PaymentRecord).dueDate !== 'string' ||
            typeof (parsed as PaymentRecord).paid !== 'boolean'
          ) throw new Error('Data pembayaran tidak valid.');
          setPaymentRecord(parsed as PaymentRecord);
        }
      })
      .catch((error: unknown) => {
        console.error('Gagal memuat status pembayaran lokal.', error);
        Alert.alert(t('paymentsTitle'), t('demoStorageLoadFailed'));
      })
      .finally(() => setPaymentLoaded(true));
  }, []);

  useEffect(() => {
    if (!remindersLoaded) return;
    AsyncStorage.setItem('uib-one-reminders', JSON.stringify(reminders)).catch((error: unknown) => {
      console.error('Gagal menyimpan data pengingat.', error);
      Alert.alert(t('reminders'), t('reminderStorageSaveFailed'));
    });
  }, [reminders, remindersLoaded]);

  useEffect(() => {
    if (!bookingsLoaded) return;
    AsyncStorage.setItem('uib-one-consultation-bookings', JSON.stringify(consultationBookings)).catch((error: unknown) => {
      console.error('Gagal menyimpan booking konsultasi lokal.', error);
      Alert.alert(t('consultation'), t('demoStorageSaveFailed'));
    });
  }, [consultationBookings, bookingsLoaded]);

  useEffect(() => {
    if (!messagesLoaded) return;
    AsyncStorage.setItem('uib-one-chat-messages', JSON.stringify(messagesByLecturer)).catch((error: unknown) => {
      console.error('Gagal menyimpan chat lokal.', error);
      Alert.alert(t('chatTitle'), t('demoStorageSaveFailed'));
    });
  }, [messagesByLecturer, messagesLoaded]);

  useEffect(() => {
    if (!lastReadLoaded) return;
    AsyncStorage.setItem('uib-one-chat-last-read', JSON.stringify(lastReadMessageIds)).catch((error: unknown) => {
      console.error('Gagal menyimpan status baca chat lokal.', error);
      Alert.alert(t('chatTitle'), t('demoStorageSaveFailed'));
    });
  }, [lastReadMessageIds, lastReadLoaded]);

  useEffect(() => {
    if (!paymentLoaded) return;
    AsyncStorage.setItem('uib-one-payment-record', JSON.stringify(paymentRecord)).catch((error: unknown) => {
      console.error('Gagal menyimpan status pembayaran lokal.', error);
      Alert.alert(t('paymentsTitle'), t('demoStorageSaveFailed'));
    });
  }, [paymentRecord, paymentLoaded]);

  const createReminder = async () => {
    const title = reminderTitle.trim();
    const dateMatch = reminderDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const timeMatch = reminderTime.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
    if (!title || !dateMatch || !timeMatch) {
      Alert.alert(t('invalidReminderTitle'), t('invalidReminderDetails'));
      return;
    }

    const scheduledDate = reminderDateTime(reminderDate, reminderTime);
    if (!scheduledDate || scheduledDate <= new Date()) {
      Alert.alert(t('invalidReminderTitle'), t('reminderMustBeFuture'));
      return;
    }

    const reminder: Reminder = {
      id: `${Date.now()}`,
      title,
      category: reminderCategory,
      date: reminderDate,
      time: reminderTime,
      completed: false,
    };
    setReminders((current) => [...current, reminder]);
    setReminderTitle('');
    setReminderOpen(false);
  };

  const toggleReminderComplete = (id: string) => {
    setReminders((current) => current.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const deleteReminder = (id: string) => {
    setReminders((current) => current.filter((item) => item.id !== id));
  };

  const addConsultationBooking = () => {
    const appointmentDate = reminderDateTime(customDate, customTime);
    if (!appointmentDate || appointmentDate <= new Date()) {
      Alert.alert(t('consultation'), t('bookingInvalid'));
      return;
    }
    setConsultationBookings((current) => [
      ...current,
      { lecturer: selectedLecturer, date: customDate, time: customTime },
    ]);
    setConsultationOpen(false);
    Alert.alert(t('consultation'), t('consultationAddedToCalendar'));
  };

  const openExternalLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Gagal membuka tautan eksternal.', error);
      Alert.alert(t('linksTitle'), t('externalLinkFailed'));
    }
  };

  const sendMessage = () => {
    const text = chatDraft.trim();
    if (!text) return;
    const lecturerName = lecturers[selectedChat].name;
    setMessagesByLecturer((current) => ({
      ...current,
      [lecturerName]: [
        ...(current[lecturerName] ?? []),
        { id: Date.now(), from: 'me', text, time: t('now') },
      ],
    }));
    setChatDraft('');
  };

  const markLecturerMessagesRead = (lecturerIndex: number) => {
    const lecturerName = lecturers[lecturerIndex].name;
    const latestIncomingMessageId = (messagesByLecturer[lecturerName] ?? [])
      .filter((message) => message.from === 'lecturer')
      .reduce((latest, message) => Math.max(latest, message.id), 0);
    setLastReadMessageIds((current) => latestIncomingMessageId > (current[lecturerName] ?? 0)
      ? { ...current, [lecturerName]: latestIncomingMessageId }
      : current);
  };

  const openChat = () => {
    markLecturerMessagesRead(selectedChat);
    setActiveTab('Chat');
  };

  const selectChat = (lecturerIndex: number) => {
    setSelectedChat(lecturerIndex);
    markLecturerMessagesRead(lecturerIndex);
  };

  if (!isLoggedIn) {
    return (
      <View style={styles.loginRoot}>
        <StatusBar style="light" />
        <View style={styles.loginHeader}>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>UIB</Text>
          </View>
          <Text style={styles.loginBrand}>UIB-One</Text>
          <Text style={styles.loginSubtitle}>Unified Academic Companion</Text>
        </View>
        <View style={styles.loginCard}>
          <Text style={styles.loginTitle}>{t('login')}</Text>
          <Text style={styles.fieldLabel}>{t('studentId')}</Text>
          <TextInput
            value={studentId}
            onChangeText={setStudentId}
              placeholder={t('studentIdPlaceholder')}
            placeholderTextColor="#A1A9B5"
            style={styles.input}
            keyboardType="number-pad"
          />
          <Text style={styles.fieldLabel}>{t('password')}</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t('passwordPlaceholder')}
            placeholderTextColor="#A1A9B5"
            style={styles.input}
            secureTextEntry
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />
          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
          >
            <Text style={styles.loginButtonText}>{t('signIn')}</Text>
          </Pressable>
          <Text style={styles.demoHint}>{t('demo')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.appRoot}>
      <StatusBar style="dark" />
      {activeTab === 'Beranda' && (
        <Dashboard
          greeting={greeting}
          onChat={openChat}
          onConsultation={() => setConsultationOpen(true)}
          onPayment={() => setActiveTab('Pembayaran')}
          onLinks={() => setActiveTab('Link')}
          consultationBookings={consultationBookings}
          reminders={reminders}
          paymentRecord={paymentRecord}
          unreadMessageCount={unreadMessageCount}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onReminders={() => setActiveTab('Pengingat')}
          language={language}
        />
      )}
      {activeTab === 'Pengingat' && (
        <ReminderScreen
          reminders={reminders}
          consultationBookings={consultationBookings}
          language={language}
          onAdd={() => setReminderOpen(true)}
          onToggleComplete={toggleReminderComplete}
          onDelete={deleteReminder}
        />
      )}
      {activeTab === 'Chat' && (
        <ChatScreen
          lecturers={lecturers}
          selectedChat={selectedChat}
          setSelectedChat={selectChat}
          messages={messages}
          chatDraft={chatDraft}
          setChatDraft={setChatDraft}
          sendMessage={sendMessage}
          onOpenLecturerProfile={() => setLecturerProfileOpen(true)}
          language={language}
        />
      )}
      {activeTab === 'Pembayaran' && (
        <PaymentScreen
          language={language}
          paymentRecord={paymentRecord}
          onChangePayment={setPaymentRecord}
          onOpenPaymentPortal={() => openExternalLink('https://myportal.uib.ac.id')}
        />
      )}
      {activeTab === 'Link' && (
        <LinksScreen language={language} onOpenLink={openExternalLink} />
      )}
      <BottomNavigation
        activeTab={activeTab}
        setActiveTab={(tab) => tab === 'Chat' ? openChat() : setActiveTab(tab)}
        language={language}
      />

      <Modal
        visible={reminderOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setReminderOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setReminderOpen(false)}>
          <Pressable style={styles.reminderModal} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t('addReminder')}</Text>
            <Text style={styles.modalLabel}>{t('reminderTitle')}</Text>
            <TextInput
              value={reminderTitle}
              onChangeText={setReminderTitle}
              placeholder={t('reminderTitle')}
              placeholderTextColor="#7B8794"
              selectionColor={COLORS.blue}
              underlineColorAndroid="transparent"
              style={styles.reminderTitleInput}
            />
            <Text style={styles.modalLabel}>{t('category')}</Text>
            <View style={styles.reminderCategoryRow}>
              {(['Tugas', 'Pembayaran', 'KRS', 'Konsultasi'] as const).map((category) => (
                <Pressable
                  key={category}
                  style={[
                    styles.reminderCategoryOption,
                    reminderCategory === category && styles.reminderCategoryOptionActive,
                  ]}
                  onPress={() => setReminderCategory(category)}
                >
                  <Text style={[
                    styles.reminderCategoryText,
                    reminderCategory === category && styles.reminderCategoryTextActive,
                  ]}>
                    {t({
                      Tugas: 'categoryTask',
                      Pembayaran: 'categoryPayment',
                      KRS: 'categoryKrs',
                      Konsultasi: 'categoryConsultation',
                    }[category])}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.modalLabel}>{t('date')} · {t('time')}</Text>
            <View style={styles.customScheduleRow}>
              <TextInput
                value={reminderDate}
                onChangeText={setReminderDate}
                placeholder="YYYY-MM-DD"
                style={styles.scheduleInput}
              />
              <TextInput
                value={reminderTime}
                onChangeText={setReminderTime}
                placeholder="HH:MM"
                style={styles.scheduleInput}
              />
            </View>
            <Pressable style={styles.modalPrimary} onPress={createReminder}>
              <Text style={styles.modalPrimaryText}>{t('saveReminder')}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={settingsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <Pressable style={styles.profileBackdrop} onPress={() => setSettingsOpen(false)}>
          <Pressable style={styles.profilePopup} onPress={() => undefined}>
            <Text style={styles.modalTitle}>{t('settings')}</Text>
            <Text style={styles.modalLabel}>{t('language')}</Text>
            {languageOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[styles.languageOption, language === option.value && styles.languageOptionActive]}
                onPress={() => setLanguage(option.value)}
              >
                <Text style={[
                  styles.languageOptionText,
                  language === option.value && styles.languageOptionTextActive,
                ]}>
                  {option.label}
                </Text>
                {language === option.value && <Text style={styles.languageCheck}>✓</Text>}
              </Pressable>
            ))}
            <Pressable style={styles.profileCloseButton} onPress={() => setSettingsOpen(false)}>
              <Text style={styles.profileCloseText}>{language === 'id' ? 'Selesai' : 'Done'}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={profileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileOpen(false)}
      >
        <Pressable style={styles.profileBackdrop} onPress={() => setProfileOpen(false)}>
          <Pressable style={styles.profilePopup} onPress={() => undefined}>
            <View style={styles.profileHeader}>
              <View style={styles.profileLargeAvatar}>
                <Text style={styles.profileLargeAvatarText}>JH</Text>
              </View>
              <View style={styles.profileNameWrap}>
                <Text style={styles.profileName}>Jefri Handika</Text>
                <Text style={styles.profileRole}>{t('studentRole')}</Text>
              </View>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('nim')}</Text>
              <Text style={styles.profileInfoValue}>{studentId.trim() || '2211001'}</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('studyProgram')}</Text>
              <Text style={styles.profileInfoValue}>Teknik Informatika</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('semester')}</Text>
              <Text style={styles.profileInfoValue}>5</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('email')}</Text>
              <Text style={styles.profileInfoValue}>jefri@uib.ac.id</Text>
            </View>
            <Pressable
              style={styles.profileLogoutButton}
              onPress={() => {
                setProfileOpen(false);
                setIsLoggedIn(false);
                setPassword('');
                setActiveTab('Beranda');
              }}
            >
              <Text style={styles.profileLogoutText}>{t('logout')}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={lecturerProfileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLecturerProfileOpen(false)}
      >
        <Pressable style={styles.profileBackdrop} onPress={() => setLecturerProfileOpen(false)}>
          <Pressable style={styles.profilePopup} onPress={() => undefined}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileLargeAvatar, { backgroundColor: lecturers[selectedChat].color }]}>
                <Text style={styles.profileLargeAvatarText}>{lecturers[selectedChat].name.charAt(0)}</Text>
              </View>
              <View style={styles.profileNameWrap}>
                <Text style={styles.profileName}>{lecturers[selectedChat].name}</Text>
                <Text style={styles.profileRole}>{t('lecturerRole')}</Text>
              </View>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('course')}</Text>
              <Text style={styles.profileInfoValue}>{lecturers[selectedChat].course}</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('room')}</Text>
              <Text style={styles.profileInfoValue}>Gedung B · 302</Text>
            </View>
            <View style={styles.profileInfoRow}>
              <Text style={styles.profileInfoLabel}>{t('consultationTime')}</Text>
              <Text style={styles.profileInfoValue}>
                {consultationBookings.some((booking) =>
                  booking.lecturer.name === lecturers[selectedChat].name
                )
                  ? consultationBookings
                      .filter((booking) => booking.lecturer.name === lecturers[selectedChat].name)
                      .map((booking) => `${booking.date}, ${booking.time}`)
                      .join('\n')
                  : ''}
              </Text>
            </View>
            <Pressable
              style={styles.profileCloseButton}
              onPress={() => setLecturerProfileOpen(false)}
            >
              <Text style={styles.profileCloseText}>{t('close')}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={consultationOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setConsultationOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setConsultationOpen(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t('consultation')}</Text>
            <Text style={styles.reminderCalendarHint}>{t('consultationDemoNote')}</Text>
            {consultationBookings.length > 0 && (
              <View style={styles.activeBookings}>
                <Text style={styles.modalLabel}>{t('activeSchedule')}</Text>
                {consultationBookings.map((booking, index) => (
                  <View key={`${booking.lecturer.name}-${booking.date}-${booking.time}-${index}`} style={styles.activeBookingRow}>
                    <View style={styles.activeBookingText}>
                      <Text style={styles.activeBookingName}>{booking.lecturer.name}</Text>
                      <Text style={styles.activeBookingDetail}>{booking.date} · {booking.time}</Text>
                    </View>
                    <Pressable
                      style={styles.cancelBookingButton}
                      onPress={() => setConsultationBookings((current) =>
                        current.filter((_, bookingIndex) => bookingIndex !== index)
                      )}
                    >
                      <Text style={styles.cancelBookingText}>{t('cancel')}</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
            <Text style={styles.modalLabel}>{t('chooseLecturer')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {lecturers.map((lecturer) => (
                <Pressable
                  key={lecturer.name}
                  style={[
                    styles.lecturerChoice,
                    selectedLecturer.name === lecturer.name && styles.lecturerChoiceActive,
                  ]}
                  onPress={() => setSelectedLecturer(lecturer)}
                >
                  <Text style={styles.lecturerChoiceName}>{lecturer.name}</Text>
                  <Text style={styles.lecturerChoiceCourse}>{lecturer.course}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Text style={styles.modalLabel}>{t('dateTime')}</Text>
            <View style={styles.customScheduleRow}>
              <TextInput
                value={customDate}
                onChangeText={setCustomDate}
                placeholder="YYYY-MM-DD"
                style={styles.scheduleInput}
              />
              <TextInput
                value={customTime}
                onChangeText={setCustomTime}
                placeholder="HH:MM"
                style={styles.scheduleInput}
              />
            </View>
            <Text style={styles.modalLabel}>{t('quickTime')}</Text>
            <View style={styles.slotGrid}>
              {['09:00', '10:00', '13:00', '15:30'].map((slot) => (
                <Pressable
                  key={slot}
                  style={[styles.slot, selectedSlot === slot && styles.slotActive]}
                  onPress={() => {
                    setSelectedSlot(slot);
                    setCustomTime(slot);
                  }}
                >
                  <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextActive]}>
                    {slot}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              style={styles.modalPrimary}
              onPress={addConsultationBooking}
            >
              <Text style={styles.modalPrimaryText}>{t('addSchedule')}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Dashboard({
  greeting,
  onChat,
  onConsultation,
  onPayment,
  onLinks,
  consultationBookings,
  reminders,
  paymentRecord,
  unreadMessageCount,
  onOpenProfile,
  onOpenSettings,
  onReminders,
  language,
}: {
  greeting: string;
  onChat: () => void;
  onConsultation: () => void;
  onPayment: () => void;
  onLinks: () => void;
  consultationBookings: ConsultationBooking[];
  reminders: Reminder[];
  paymentRecord: PaymentRecord;
  unreadMessageCount: number;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onReminders: () => void;
  language: Language;
}) {
  const [selectedAgenda, setSelectedAgenda] = useState<AgendaDetail | null>(null);
  const [allAgendaOpen, setAllAgendaOpen] = useState(false);
  const dashboardText = translations[language];
  const localeByLanguage: Record<Language, string> = {
    id: 'id-ID', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR',
  };
  const locale = localeByLanguage[language];
  const categoryColors: Record<Reminder['category'], string> = {
    Tugas: COLORS.blue,
    Pembayaran: COLORS.orange,
    KRS: '#9B51E0',
    Konsultasi: COLORS.green,
  };
  const categoryTranslationKeys: Record<Reminder['category'], string> = {
    Tugas: 'categoryTask',
    Pembayaran: 'categoryPayment',
    KRS: 'categoryKrs',
    Konsultasi: 'categoryConsultation',
  };
  const dateParts = (dateString: string) => {
    const date = new Date(`${dateString}T12:00:00`);
    return {
      day: String(date.getDate()).padStart(2, '0'),
      month: new Intl.DateTimeFormat(locale, { month: 'short' }).format(date).replace('.', '').toUpperCase(),
    };
  };
  const agendaItems: AgendaDetail[] = [
    ...reminders
      .filter((reminder) => !reminder.completed)
      .map((reminder) => {
        const parts = dateParts(reminder.date);
        const categoryLabel = dashboardText[categoryTranslationKeys[reminder.category]];
        return {
          category: reminder.category,
          color: categoryColors[reminder.category],
          date: reminder.date,
          ...parts,
          title: reminder.title,
          detail: `${categoryLabel} · ${reminder.time}`,
          description: reminder.title,
        };
      }),
    ...(!paymentRecord.paid ? [{
      category: 'Pembayaran' as const,
      color: categoryColors.Pembayaran,
      date: paymentRecord.dueDate,
      ...dateParts(paymentRecord.dueDate),
      title: dashboardText.paymentDeadline,
      detail: `${dashboardText.feeAmount}: Rp${Number(paymentRecord.amount).toLocaleString(locale)}`,
      description: dashboardText.paymentDeadline,
    }] : []),
    ...consultationBookings.map((booking) => ({
      category: 'Konsultasi' as const,
      color: categoryColors.Konsultasi,
      date: booking.date,
      ...dateParts(booking.date),
      title: `${dashboardText.consultation}: ${booking.lecturer.course}`,
      detail: `${booking.lecturer.name} · ${booking.time}`,
      description: `${dashboardText.consultation}: ${booking.lecturer.name}`,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const dueDate = new Date(`${paymentRecord.dueDate}T12:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / 86400000);
  const countdownLabel = daysUntilDue < 0
    ? dashboardText.overdueBy.replace('{days}', String(Math.abs(daysUntilDue)))
    : daysUntilDue === 0
      ? dashboardText.dueToday
      : dashboardText.daysRemaining.replace('{days}', String(daysUntilDue));
  const formattedAmount = new Intl.NumberFormat(locale).format(Number(paymentRecord.amount));
  const formattedDueDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dueDate);
  const paymentSummary = `${formattedDueDate} · Rp${formattedAmount} · ${paymentRecord.paid ? dashboardText.paid : dashboardText.unpaid} · ${countdownLabel}`;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.dashboardContent}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.studentName}>Jefri Handika 👋</Text>
          <Text style={styles.demoModeText}>{dashboardText.demoMode}</Text>
        </View>
        <View style={styles.profileActions}>
          <Pressable style={styles.settingsButton} onPress={onOpenSettings}>
            <Text style={styles.settingsButtonText}>⚙</Text>
          </Pressable>
          <Pressable style={styles.avatar} onPress={onOpenProfile}>
            <Text style={styles.avatarText}>JH</Text>
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.paymentAlert} onPress={onPayment}>
        <View style={styles.alertIcon}>
          <Text style={styles.alertIconText}>Rp</Text>
        </View>
        <View style={styles.alertTextWrap}>
          <Text style={styles.alertTitle}>{dashboardText.paymentDeadline}</Text>
          <Text style={styles.alertSubtitle}>{paymentSummary}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>{dashboardText.todaySummary}</Text>
      <View style={styles.summaryGrid}>
        <Pressable style={[styles.summaryCard, styles.summaryBlue]} onPress={onReminders}>
          <Text style={styles.summaryEmoji}>📚</Text>
          <Text style={[styles.summaryCount, { color: COLORS.blue }]}>
            {reminders.filter((reminder) =>
              (reminder.category === 'Tugas' || reminder.category === 'KRS') && !reminder.completed
            ).length}
          </Text>
          <Text style={styles.summaryLabel}>{dashboardText.upcomingTasks}</Text>
        </Pressable>
        <Pressable style={[styles.summaryCard, styles.summaryGreen]} onPress={onChat}>
          <Text style={styles.summaryEmoji}>💬</Text>
          <Text style={[styles.summaryCount, { color: COLORS.green }]}>{unreadMessageCount}</Text>
          <Text style={styles.summaryLabel}>{dashboardText.lecturerMessages}</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{dashboardText.agenda}</Text>
        <Pressable onPress={() => setAllAgendaOpen(true)}>
          <Text style={styles.sectionAction}>{dashboardText.seeAll}</Text>
        </Pressable>
      </View>
      <View style={styles.agendaCard}>
        {agendaItems.slice(0, 5).map((item, index) => (
          <View key={item.title}>
            {index > 0 && <View style={styles.divider} />}
            <AgendaItem item={item} onPress={() => setSelectedAgenda(item)} />
          </View>
        ))}
        {agendaItems.length === 0 && (
          <Text style={styles.emptyAgendaText}>{dashboardText.noAgenda}.</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>{dashboardText.quickAccess}</Text>
      <View style={styles.quickGrid}>
        <QuickAction icon="💬" title={dashboardText.chatLecturer} onPress={onChat} />
        <QuickAction icon="📅" title={dashboardText.consultation} onPress={onConsultation} />
        <QuickAction icon="💳" title={dashboardText.paymentButton} onPress={onPayment} />
        <QuickAction icon="🔗" title={dashboardText.portal} onPress={onLinks} />
      </View>

      <Modal
        visible={selectedAgenda !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAgenda(null)}
      >
        <Pressable style={styles.profileBackdrop} onPress={() => setSelectedAgenda(null)}>
          <Pressable style={styles.profilePopup} onPress={() => undefined}>
            {selectedAgenda && (
              <>
                <View style={[styles.agendaDetailBadge, { backgroundColor: selectedAgenda.color + '18' }]}>
                  <Text style={[styles.agendaDetailBadgeText, { color: selectedAgenda.color }]}>
                    {dashboardText[categoryTranslationKeys[selectedAgenda.category]]}
                  </Text>
                </View>
                <Text style={styles.agendaDetailTitle}>{selectedAgenda.title}</Text>
                <Text style={styles.agendaDetailDate}>
                  {selectedAgenda.day} {selectedAgenda.month}
                </Text>
                <Text style={styles.agendaDetailDescription}>{selectedAgenda.description}</Text>
                <View style={styles.profileInfoRow}>
                  <Text style={styles.profileInfoLabel}>{dashboardText.information}</Text>
                  <Text style={styles.profileInfoValue}>{selectedAgenda.detail}</Text>
                </View>
                <Pressable style={styles.profileCloseButton} onPress={() => setSelectedAgenda(null)}>
                  <Text style={styles.profileCloseText}>{dashboardText.close}</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={allAgendaOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAllAgendaOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setAllAgendaOpen(false)}>
          <Pressable style={styles.allAgendaPopup} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{dashboardText.allAgenda}</Text>
            {(['Tugas', 'Pembayaran', 'KRS', 'Konsultasi'] as const).map((category) => {
              const grouped = agendaItems.filter((item) => item.category === category);
              const categoryLabel = dashboardText[categoryTranslationKeys[category]];
              return (
                <View key={category} style={styles.agendaGroup}>
                  <Text style={styles.agendaGroupTitle}>{categoryLabel}</Text>
                  {grouped.length > 0 ? grouped.map((item) => (
                    <Pressable
                      key={item.title}
                      style={styles.allAgendaItem}
                      onPress={() => {
                        setAllAgendaOpen(false);
                        setSelectedAgenda(item);
                      }}
                    >
                      <View style={[styles.smallDateBox, { backgroundColor: item.color + '18' }]}>
                        <Text style={[styles.smallDateText, { color: item.color }]}>
                          {item.day} {item.month}
                        </Text>
                      </View>
                      <View style={styles.allAgendaText}>
                        <Text style={styles.allAgendaTitle}>{item.title}</Text>
                        <Text style={styles.allAgendaDetail}>{item.detail}</Text>
                      </View>
                      <Text style={styles.chevron}>›</Text>
                    </Pressable>
                  )) : (
                    <Text style={styles.emptyAgendaText}>{dashboardText.noAgenda}.</Text>
                  )}
                </View>
              );
            })}
            <Pressable style={styles.profileCloseButton} onPress={() => setAllAgendaOpen(false)}>
              <Text style={styles.profileCloseText}>{dashboardText.close}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function AgendaItem({
  item,
  onPress,
}: {
  item: AgendaDetail;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.agendaItem} onPress={onPress}>
      <View style={[styles.dateBox, { backgroundColor: item.color + '16' }]}>
        <Text style={[styles.dateDay, { color: item.color }]}>{item.day}</Text>
        <Text style={[styles.dateMonth, { color: item.color }]}>{item.month}</Text>
      </View>
      <View style={styles.agendaText}>
        <Text style={styles.agendaTitle}>{item.title}</Text>
        <Text style={styles.agendaDetail}>{item.detail}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function QuickAction({ icon, title, onPress }: { icon: string; title: string; onPress: () => void }) {
  return (
    <Pressable style={styles.quickAction} onPress={onPress}>
      <View style={styles.quickIcon}><Text style={styles.quickEmoji}>{icon}</Text></View>
      <Text style={styles.quickText}>{title}</Text>
    </Pressable>
  );
}

function ReminderScreen({
  reminders,
  consultationBookings,
  language,
  onAdd,
  onToggleComplete,
  onDelete,
}: {
  reminders: Reminder[];
  consultationBookings: ConsultationBooking[];
  language: Language;
  onAdd: () => void;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showCalendar, setShowCalendar] = useState(false);
  const rt = (key: string) => translations[language][key] ?? key;
  const calendarEvents: CalendarEvent[] = [
    ...reminders.map((reminder) => ({
      id: reminder.id,
      title: reminder.title,
      category: reminder.category,
      date: reminder.date,
      time: reminder.time,
      completed: reminder.completed,
    })),
    ...consultationBookings.map((booking, index) => ({
      id: `consultation-${index}-${booking.date}-${booking.time}`,
      title: `${rt('consultation')}: ${booking.lecturer.name}`,
      category: 'Konsultasi' as const,
      date: booking.date,
      time: booking.time,
      completed: false,
    })),
  ];
  const sortedReminders = [...reminders].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );
  const categoryLabel = (category: Reminder['category']) => {
    const keys: Record<Reminder['category'], string> = {
      Tugas: 'categoryTask',
      Pembayaran: 'categoryPayment',
      KRS: 'categoryKrs',
      Konsultasi: 'categoryConsultation',
    };
    return rt(keys[category]);
  };
  const categoryColor: Record<Reminder['category'], string> = {
    Tugas: COLORS.blue,
    Pembayaran: COLORS.orange,
    KRS: '#9B51E0',
    Konsultasi: COLORS.green,
  };

  if (showCalendar) {
    return (
      <CalendarScreen
        events={calendarEvents}
        language={language}
        onBack={() => setShowCalendar(false)}
      />
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.innerContent}>
      <View style={styles.reminderHeader}>
        <View style={styles.reminderHeadingText}>
          <Text style={styles.screenTitle}>{rt('reminders')}</Text>
          <Text style={styles.screenSubtitle}>{rt('reminderDemoNote')}</Text>
        </View>
        <View style={styles.reminderHeaderActions}>
          <Pressable
            style={styles.calendarButton}
            onPress={() => setShowCalendar(true)}
            accessibilityLabel={rt('openCalendar')}
          >
            <Text style={styles.calendarButtonIcon}>▦</Text>
          </Pressable>
          <Pressable style={styles.addReminderButton} onPress={onAdd}>
            <Text style={styles.addReminderButtonText}>＋</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.demoModeText}>{rt('demoMode')}</Text>
      <Text style={styles.reminderCalendarHint}>{rt('calendarHint')}</Text>
      <Pressable style={styles.reminderCreateCard} onPress={onAdd}>
        <Text style={styles.reminderCreateIcon}>🔔</Text>
        <View style={styles.reminderCreateText}>
          <Text style={styles.reminderCreateTitle}>{rt('addReminder')}</Text>
          <Text style={styles.reminderCreateSubtitle}>{rt('reminderCreateHint')}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      {sortedReminders.length === 0 ? (
        <View style={styles.emptyReminderCard}>
          <Text style={styles.emptyReminderEmoji}>📭</Text>
          <Text style={styles.emptyReminderText}>{rt('noReminders')}</Text>
        </View>
      ) : (
        sortedReminders.map((reminder) => (
          <View key={reminder.id} style={[styles.reminderCard, reminder.completed && styles.reminderCardCompleted]}>
            <Pressable
              style={[styles.reminderCheck, reminder.completed && styles.reminderCheckDone]}
              onPress={() => onToggleComplete(reminder.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: reminder.completed }}
              accessibilityLabel={`${rt(reminder.completed ? 'markIncomplete' : 'markComplete')}: ${reminder.title}`}
            >
              <Text style={styles.reminderCheckText}>{reminder.completed ? '✓' : ''}</Text>
            </Pressable>
            <View style={styles.reminderInfo}>
              <View style={[styles.reminderCategoryBadge, { backgroundColor: `${categoryColor[reminder.category]}18` }]}>
                <Text style={[styles.reminderCategoryBadgeText, { color: categoryColor[reminder.category] }]}>
                  {categoryLabel(reminder.category)}
                </Text>
              </View>
              <Text style={[styles.reminderItemTitle, reminder.completed && styles.reminderItemTitleDone]}>
                {reminder.title}
              </Text>
              <Text style={styles.reminderDateText}>{reminder.date} · {reminder.time}</Text>
            </View>
            <Pressable
              style={styles.reminderDeleteButton}
              onPress={() => onDelete(reminder.id)}
              accessibilityLabel={rt('deleteReminder')}
            >
              <Text style={styles.reminderDeleteText}>×</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function CalendarScreen({
  events,
  language,
  onBack,
}: {
  events: CalendarEvent[];
  language: Language;
  onBack: () => void;
}) {
  const ct = (key: string) => translations[language][key] ?? key;
  const localeByLanguage: Record<Language, string> = {
    id: 'id-ID',
    en: 'en-US',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
  };
  const locale = localeByLanguage[language];
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => localDateKey(new Date()));
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, index + 1))
  );
  const selectedEvents = events.filter((event) => event.date === selectedDate);
  const categoryColors: Record<Reminder['category'], string> = {
    Tugas: COLORS.blue,
    Pembayaran: COLORS.orange,
    KRS: '#9B51E0',
    Konsultasi: COLORS.green,
  };
  const categoryKeys: Record<Reminder['category'], string> = {
    Tugas: 'categoryTask',
    Pembayaran: 'categoryPayment',
    KRS: 'categoryKrs',
    Konsultasi: 'categoryConsultation',
  };

  const changeMonth = (amount: number) => {
    const targetMonth = new Date(year, month + amount, 1);
    const selectedDay = Number(selectedDate.slice(-2));
    const targetDay = Math.min(
      selectedDay,
      new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate()
    );
    setVisibleMonth(targetMonth);
    setSelectedDate(localDateKey(new Date(targetMonth.getFullYear(), targetMonth.getMonth(), targetDay)));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.innerContent}>
      <View style={styles.calendarHeader}>
        <Pressable style={styles.calendarBackButton} onPress={onBack}>
          <Text style={styles.calendarBackText}>‹ {ct('reminders')}</Text>
        </Pressable>
        <Text style={styles.screenTitle}>{ct('calendar')}</Text>
      </View>
      <View style={styles.calendarCard}>
        <View style={styles.calendarMonthHeader}>
          <Pressable
            style={styles.monthArrow}
            onPress={() => changeMonth(-1)}
            accessibilityLabel={ct('previousMonth')}
          >
            <Text style={styles.monthArrowText}>‹</Text>
          </Pressable>
          <Text style={styles.calendarMonthTitle}>
            {new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(visibleMonth)}
          </Text>
          <Pressable
            style={styles.monthArrow}
            onPress={() => changeMonth(1)}
            accessibilityLabel={ct('nextMonth')}
          >
            <Text style={styles.monthArrowText}>›</Text>
          </Pressable>
        </View>
        <View style={styles.calendarGrid}>
          {weekdays.map((weekday, index) => (
            <View key={`weekday-${index}`} style={styles.calendarWeekday}>
              <Text style={styles.calendarWeekdayText}>{weekday}</Text>
            </View>
          ))}
          {cells.map((day, index) => {
            if (day === null) {
              return <View key={`blank-${index}`} style={styles.calendarDayCell} />;
            }
            const dateKey = localDateKey(new Date(year, month, day));
            const dayEvents = events.filter((event) => event.date === dateKey);
            const isSelected = selectedDate === dateKey;
            const isToday = localDateKey(new Date()) === dateKey;
            return (
              <Pressable
                key={dateKey}
                style={styles.calendarDayCell}
                onPress={() => setSelectedDate(dateKey)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${dateKey}${dayEvents.length ? `, ${dayEvents.length} ${ct('calendarEvents')}` : ''}`}
              >
                <View style={[
                  styles.calendarDayNumber,
                  isToday && styles.calendarToday,
                  isSelected && styles.calendarSelectedDay,
                ]}>
                  <Text style={[
                    styles.calendarDayText,
                    isToday && styles.calendarTodayText,
                    isSelected && styles.calendarSelectedDayText,
                  ]}>
                    {day}
                  </Text>
                </View>
                <View style={styles.calendarDots}>
                  {dayEvents.slice(0, 3).map((event) => (
                    <View
                      key={event.id}
                      style={[styles.calendarDot, { backgroundColor: categoryColors[event.category] }]}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Text style={styles.calendarEventsHeading}>
        {new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(
          new Date(`${selectedDate}T12:00:00`)
        )}
      </Text>
      {selectedEvents.length > 0 ? selectedEvents.map((event) => (
        <View key={event.id} style={styles.calendarEventCard}>
          <View style={[styles.calendarEventStripe, { backgroundColor: categoryColors[event.category] }]} />
          <View style={styles.calendarEventInfo}>
            <Text style={styles.calendarEventTime}>{event.time}</Text>
            <Text style={[styles.calendarEventTitle, event.completed && styles.reminderItemTitleDone]}>
              {event.title}
            </Text>
            <Text style={styles.calendarEventCategory}>{ct(categoryKeys[event.category])}</Text>
          </View>
        </View>
      )) : (
        <View style={styles.calendarEmpty}>
          <Text style={styles.emptyAgendaText}>{ct('noEventsForDate')}</Text>
        </View>
      )}
      <View style={styles.calendarLegend}>
        {(['Tugas', 'Pembayaran', 'KRS', 'Konsultasi'] as const).map((category) => (
          <View key={category} style={styles.calendarLegendItem}>
            <View style={[styles.calendarDot, { backgroundColor: categoryColors[category] }]} />
            <Text style={styles.calendarLegendText}>{ct(categoryKeys[category])}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ChatScreen({
  lecturers,
  selectedChat,
  setSelectedChat,
  messages,
  chatDraft,
  setChatDraft,
  sendMessage,
  onOpenLecturerProfile,
  language,
}: {
  lecturers: Lecturer[];
  selectedChat: number;
  setSelectedChat: (value: number) => void;
  messages: Message[];
  chatDraft: string;
  setChatDraft: (value: string) => void;
  sendMessage: () => void;
  onOpenLecturerProfile: () => void;
  language: Language;
}) {
  const ct = (key: string) => translations[language][key] ?? key;
  return (
    <View style={styles.chatRoot}>
      <View style={styles.chatHeader}>
        <Text style={styles.screenTitle}>{ct('chatTitle')}</Text>
        <Text style={styles.chatHeaderSubtitle}>{ct('chatSubtitle')}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.lecturerStrip}>
        {lecturers.map((lecturer, index) => (
          <Pressable
            key={lecturer.name}
            style={[styles.lecturerMini, selectedChat === index && styles.lecturerMiniActive]}
            onPress={() => setSelectedChat(index)}
          >
            <View style={[styles.lecturerAvatar, { backgroundColor: lecturer.color }]}>
              <Text style={styles.lecturerAvatarText}>{lecturer.name.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.lecturerName}>{lecturer.name}</Text>
              <Text style={styles.lecturerCourse}>{lecturer.course}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.chatNameBar}>
        <Pressable style={styles.chatLecturerIdentity} onPress={onOpenLecturerProfile}>
          <View style={[styles.lecturerAvatar, { backgroundColor: lecturers[selectedChat].color }]}>
            <Text style={styles.lecturerAvatarText}>{lecturers[selectedChat].name.charAt(0)}</Text>
          </View>
          <View>
            <Text style={styles.chatName}>{lecturers[selectedChat].name}</Text>
            <Text style={styles.chatStatus}>● {ct('active')} · {ct('tapProfile')}</Text>
          </View>
        </Pressable>
      </View>
      <ScrollView style={styles.messageList} contentContainerStyle={styles.messageContent}>
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.from === 'me' ? styles.myMessage : styles.lecturerMessage,
            ]}
          >
            <Text style={[
              styles.messageText,
              message.from === 'me' && styles.myMessageText,
            ]}>
              {message.text}
            </Text>
            <Text style={[
              styles.messageTime,
              message.from === 'me' && styles.myMessageTime,
            ]}>
              {message.time}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={chatDraft}
          onChangeText={setChatDraft}
          placeholder={ct('chatPlaceholder')}
          placeholderTextColor="#A1A9B5"
          style={styles.composerInput}
          multiline={false}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={sendMessage}
        />
        <Pressable style={styles.sendButton} onPress={sendMessage}>
          <Text style={styles.sendButtonText}>➤</Text>
        </Pressable>
      </View>
    </View>
  );
}

function PaymentScreen({
  language,
  paymentRecord,
  onChangePayment,
  onOpenPaymentPortal,
}: {
  language: Language;
  paymentRecord: PaymentRecord;
  onChangePayment: (record: PaymentRecord) => void;
  onOpenPaymentPortal: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [amountDraft, setAmountDraft] = useState(paymentRecord.amount);
  const [dueDateDraft, setDueDateDraft] = useState(paymentRecord.dueDate);
  const pt = (key: string) => translations[language][key] ?? key;
  const localeByLanguage: Record<Language, string> = {
    id: 'id-ID', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR',
  };
  const locale = localeByLanguage[language];
  const dueDate = reminderDateTime(paymentRecord.dueDate, '12:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilDue = dueDate
    ? Math.ceil((dueDate.getTime() - today.getTime()) / 86400000)
    : 0;
  const countdownLabel = daysUntilDue < 0
    ? pt('overdueBy').replace('{days}', String(Math.abs(daysUntilDue)))
    : daysUntilDue === 0
      ? pt('dueToday')
      : pt('daysRemaining').replace('{days}', String(daysUntilDue));
  const formattedAmount = new Intl.NumberFormat(locale).format(Number(paymentRecord.amount));
  const formattedDueDate = dueDate
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(dueDate)
    : paymentRecord.dueDate;

  const saveFeeDetails = () => {
    const amount = amountDraft.replace(/\D/g, '');
    if (!amount || Number(amount) <= 0 || !reminderDateTime(dueDateDraft, '12:00')) {
      Alert.alert(pt('paymentsTitle'), pt('invalidFeeDetails'));
      return;
    }
    onChangePayment({ ...paymentRecord, amount, dueDate: dueDateDraft });
    setEditing(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.innerContent}>
      <Text style={styles.screenTitle}>{pt('paymentsTitle')}</Text>
      <Text style={styles.screenSubtitle}>{pt('paymentsSubtitle')}</Text>
      <Text style={styles.demoModeText}>{pt('demoMode')}</Text>
      <View style={[styles.paymentStatusCard, paymentRecord.paid && styles.paymentStatusPaid]}>
        <View style={styles.paymentStatusTop}>
          <View>
            <Text style={styles.paymentStatusLabel}>{pt('oddSemester')}</Text>
            <Text style={[styles.paymentStatus, { color: paymentRecord.paid ? COLORS.green : COLORS.red }]}>
              {paymentRecord.paid ? pt('paid') : pt('unpaid')}
            </Text>
          </View>
          <View style={[styles.paymentBadge, paymentRecord.paid && styles.paymentBadgePaid]}>
            <Text style={[styles.paymentBadgeText, paymentRecord.paid && { color: COLORS.green }]}>
              {paymentRecord.paid ? '✓' : '!'}
            </Text>
          </View>
        </View>
        <Text style={styles.paymentAmount}>Rp{formattedAmount}</Text>
        <Text style={styles.paymentDue}>
          {paymentRecord.paid
            ? `${pt('paidDatePrefix')} ${paymentRecord.paidDate ?? formattedDueDate}`
            : `${formattedDueDate} · ${countdownLabel}`}
        </Text>
      </View>

      {editing ? (
        <View style={styles.paymentDetailCard}>
          <Text style={styles.paymentDetailTitle}>{pt('editFeeDetails')}</Text>
          <Text style={styles.fieldLabel}>{pt('feeAmount')}</Text>
          <TextInput
            value={amountDraft}
            onChangeText={setAmountDraft}
            keyboardType="number-pad"
            style={styles.paymentEditInput}
          />
          <Text style={styles.fieldLabel}>{pt('feeDueDate')}</Text>
          <TextInput
            value={dueDateDraft}
            onChangeText={setDueDateDraft}
            placeholder="YYYY-MM-DD"
            style={styles.paymentEditInput}
          />
          <Pressable style={styles.payButton} onPress={saveFeeDetails}>
            <Text style={styles.payButtonText}>{pt('saveFeeDetails')}</Text>
          </Pressable>
          <Pressable style={styles.paymentCancelEdit} onPress={() => setEditing(false)}>
            <Text style={styles.paymentCancelEditText}>{pt('cancel')}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.paymentDetailCard}>
          <Text style={styles.paymentDetailTitle}>{pt('billDetails')}</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{pt('feeAmount')}</Text>
            <Text style={styles.detailAmount}>Rp{formattedAmount}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{pt('feeDueDate')}</Text>
            <Text style={styles.detailAmount}>{formattedDueDate}</Text>
          </View>
          <Pressable
            style={styles.paymentEditButton}
            onPress={() => {
              setAmountDraft(paymentRecord.amount);
              setDueDateDraft(paymentRecord.dueDate);
              setEditing(true);
            }}
          >
            <Text style={styles.paymentEditButtonText}>{pt('editFeeDetails')}</Text>
          </Pressable>
        </View>
      )}
      <Pressable
        style={[styles.payButton, paymentRecord.paid && styles.payButtonPaid]}
        onPress={() => onChangePayment({
          ...paymentRecord,
          paid: !paymentRecord.paid,
          paidDate: paymentRecord.paid ? undefined : new Intl.DateTimeFormat(locale).format(new Date()),
        })}
      >
        <Text style={styles.payButtonText}>
          {paymentRecord.paid ? pt('cancelPayment') : pt('recordPayment')}
        </Text>
      </Pressable>
      <Pressable style={styles.paymentPortalButton} onPress={onOpenPaymentPortal}>
        <Text style={styles.paymentPortalButtonText}>{pt('openPaymentPortal')}</Text>
      </Pressable>
    </ScrollView>
  );
}

function LinksScreen({
  language,
  onOpenLink,
}: {
  language: Language;
  onOpenLink: (url: string) => void;
}) {
  const lt = (key: string) => translations[language][key] ?? key;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.innerContent}>
      <Text style={styles.screenTitle}>{lt('linksTitle')}</Text>
      <Text style={styles.screenSubtitle}>{lt('linksSubtitle')}</Text>
      <Text style={styles.demoModeText}>{lt('demoMode')}</Text>
      <View style={styles.linksList}>
        {portalLinks.map((link) => (
          <Pressable key={link.id} style={styles.linkCard} onPress={() => onOpenLink(link.url)}>
            <View style={[styles.linkIcon, { backgroundColor: link.color + '18' }]}>
              <Text style={[styles.linkIconText, { color: link.color }]}>{link.icon}</Text>
            </View>
            <View style={styles.linkTextWrap}>
              <Text style={styles.linkTitle}>{link.title}</Text>
              <Text style={styles.linkSubtitle}>{lt(link.subtitleKey)}</Text>
            </View>
            <Text style={styles.linkArrow}>↗</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function BottomNavigation({
  activeTab,
  setActiveTab,
  language,
}: {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  language: Language;
}) {
  const items: { label: Tab; icon: string }[] = [
    { label: 'Beranda', icon: '⌂' },
    { label: 'Pengingat', icon: '◷' },
    { label: 'Chat', icon: '◎' },
    { label: 'Pembayaran', icon: '▣' },
    { label: 'Link', icon: '↗' },
  ];
  const bottomLabels: Record<Tab, string> = {
    Beranda: translations[language].home,
    Pengingat: translations[language].reminders,
    Chat: translations[language].chat,
    Pembayaran: translations[language].payment,
    Link: translations[language].link,
  };

  return (
    <View style={styles.bottomNav}>
      {items.map((item) => (
        <Pressable
          key={item.label}
          style={styles.navItem}
          onPress={() => setActiveTab(item.label)}
        >
          <Text style={[styles.navIcon, activeTab === item.label && styles.navIconActive]}>
            {item.icon}
          </Text>
          <Text style={[styles.navLabel, activeTab === item.label && styles.navLabelActive]}>
            {bottomLabels[item.label]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: { flex: 1, backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background },
  dashboardContent: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 48 : 20, paddingBottom: 110 },
  innerContent: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 48 : 20, paddingBottom: 110 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { color: COLORS.muted, fontSize: 14 },
  studentName: { color: COLORS.navy, fontSize: 21, fontWeight: '800', marginTop: 3 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.white, fontWeight: '800' },
  profileActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingsButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center' },
  settingsButtonText: { color: COLORS.navy, fontSize: 17 },
  profileBackdrop: { flex: 1, backgroundColor: 'rgba(15, 32, 51, 0.45)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  profilePopup: { width: '100%', maxWidth: 420, backgroundColor: COLORS.white, borderRadius: 20, padding: 18 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  profileLargeAvatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' },
  profileLargeAvatarText: { color: COLORS.white, fontSize: 18, fontWeight: '900' },
  profileNameWrap: { flex: 1, marginLeft: 12 },
  profileName: { color: COLORS.navy, fontSize: 17, fontWeight: '900' },
  profileRole: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  profileInfoRow: { minHeight: 43, borderBottomWidth: 1, borderBottomColor: COLORS.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  profileInfoLabel: { color: COLORS.muted, fontSize: 12 },
  profileInfoValue: { flex: 1, color: COLORS.text, fontSize: 12, fontWeight: '800', textAlign: 'right' },
  profileLogoutButton: { height: 46, borderRadius: 12, backgroundColor: COLORS.redLight, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  profileLogoutText: { color: COLORS.red, fontWeight: '800' },
  profileCloseButton: { height: 46, borderRadius: 12, backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  profileCloseText: { color: COLORS.white, fontWeight: '800' },
  languageOption: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  languageOptionActive: { borderColor: COLORS.blue, backgroundColor: COLORS.blueLight },
  languageOptionText: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  languageOptionTextActive: { color: COLORS.blue },
  languageCheck: { color: COLORS.blue, fontSize: 16, fontWeight: '900' },
  customScheduleRow: { flexDirection: 'row', gap: 8 },
  scheduleInput: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, backgroundColor: '#FAFBFD', paddingHorizontal: 10, color: COLORS.text, fontSize: 12 },
  reminderModal: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 28, maxHeight: '90%' },
  reminderTitleInput: { width: '100%', height: 50, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.white, paddingHorizontal: 12, paddingVertical: 0, color: COLORS.text, fontSize: 16, fontWeight: '600', textAlignVertical: 'center' },
  reminderHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  reminderHeadingText: { flex: 1, marginRight: 12 },
  reminderHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  calendarButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line },
  calendarButtonIcon: { color: COLORS.blue, fontSize: 21, fontWeight: '800' },
  reminderCalendarHint: { color: COLORS.green, fontSize: 11, lineHeight: 16, marginBottom: 10 },
  addReminderButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.blue },
  addReminderButtonText: { color: COLORS.white, fontSize: 26, lineHeight: 28 },
  reminderCreateCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.blueLight, borderRadius: 16, paddingHorizontal: 14, marginBottom: 16 },
  reminderCreateIcon: { fontSize: 24, marginRight: 12 },
  reminderCreateText: { flex: 1 },
  reminderCreateTitle: { color: COLORS.navy, fontWeight: '800', fontSize: 14 },
  reminderCreateSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  emptyReminderCard: { minHeight: 180, borderRadius: 16, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', padding: 22 },
  emptyReminderEmoji: { fontSize: 32, marginBottom: 10 },
  emptyReminderText: { color: COLORS.muted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
  reminderCard: { minHeight: 98, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: COLORS.line },
  reminderCardCompleted: { opacity: 0.65 },
  reminderCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  reminderCheckDone: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  reminderCheckText: { color: COLORS.white, fontWeight: '900', fontSize: 14 },
  reminderInfo: { flex: 1 },
  reminderCategoryBadge: { alignSelf: 'flex-start', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 5 },
  reminderCategoryBadgeText: { fontSize: 10, fontWeight: '800' },
  reminderItemTitle: { color: COLORS.text, fontSize: 13, fontWeight: '800' },
  reminderItemTitleDone: { textDecorationLine: 'line-through', color: COLORS.muted },
  reminderDateText: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  reminderDeleteButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  reminderDeleteText: { color: COLORS.red, fontSize: 24 },
  reminderCategoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  reminderCategoryOption: { width: '48%', minHeight: 38, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  reminderCategoryOptionActive: { backgroundColor: COLORS.blueLight, borderColor: COLORS.blue },
  reminderCategoryText: { color: COLORS.text, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  reminderCategoryTextActive: { color: COLORS.blue },
  activeBookings: { marginBottom: 10 },
  activeBookingRow: { minHeight: 54, borderRadius: 10, backgroundColor: COLORS.background, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 7, flexDirection: 'row', alignItems: 'center' },
  activeBookingText: { flex: 1 },
  activeBookingName: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  activeBookingDetail: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  agendaDetailBadge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, marginBottom: 10 },
  agendaDetailBadgeText: { fontSize: 11, fontWeight: '900' },
  agendaDetailTitle: { color: COLORS.navy, fontSize: 18, fontWeight: '900' },
  agendaDetailDate: { color: COLORS.blue, fontSize: 12, fontWeight: '800', marginTop: 6 },
  agendaDetailDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 12, marginBottom: 8 },
  allAgendaPopup: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 24, maxHeight: '82%' },
  agendaGroup: { marginBottom: 12 },
  agendaGroupTitle: { color: COLORS.navy, fontSize: 14, fontWeight: '900', marginBottom: 8 },
  allAgendaItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 12, padding: 10, marginBottom: 7 },
  smallDateBox: { width: 64, height: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  smallDateText: { fontSize: 10, fontWeight: '900' },
  allAgendaText: { flex: 1, marginLeft: 10 },
  allAgendaTitle: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  allAgendaDetail: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  emptyAgendaText: { color: COLORS.muted, fontSize: 12, paddingVertical: 8 },
  paymentAlert: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.orangeLight, borderRadius: 16, padding: 14, marginBottom: 22, borderWidth: 1, borderColor: '#FFE1BC' },
  alertIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: COLORS.orange, alignItems: 'center', justifyContent: 'center' },
  alertIconText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  alertTextWrap: { flex: 1, marginLeft: 12 },
  alertTitle: { color: COLORS.text, fontWeight: '800', fontSize: 14 },
  alertSubtitle: { color: '#9A5F20', fontSize: 12, marginTop: 3 },
  chevron: { color: COLORS.muted, fontSize: 26, marginLeft: 8 },
  sectionTitle: { color: COLORS.navy, fontWeight: '800', fontSize: 17, marginBottom: 12 },
  summaryGrid: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  summaryCard: { flex: 1, height: 112, borderRadius: 16, padding: 14 },
  summaryBlue: { backgroundColor: COLORS.blueLight },
  summaryGreen: { backgroundColor: COLORS.greenLight },
  summaryEmoji: { fontSize: 20 },
  summaryCount: { fontSize: 28, fontWeight: '900', marginTop: 4 },
  summaryLabel: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionAction: { color: COLORS.blue, fontSize: 13, fontWeight: '700', marginBottom: 12 },
  agendaCard: { backgroundColor: COLORS.white, borderRadius: 16, paddingHorizontal: 14, marginBottom: 22 },
  agendaItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  dateBox: { width: 48, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontSize: 17, fontWeight: '900' },
  dateMonth: { fontSize: 9, fontWeight: '800', marginTop: 1 },
  agendaText: { flex: 1, marginLeft: 12 },
  agendaTitle: { color: COLORS.text, fontWeight: '800', fontSize: 13 },
  agendaDetail: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.line },
  quickGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  quickAction: { width: '23%', alignItems: 'center' },
  quickIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.line },
  quickEmoji: { fontSize: 23 },
  quickText: { color: COLORS.text, fontSize: 11, textAlign: 'center', marginTop: 7, fontWeight: '700' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 82, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.line, flexDirection: 'row', paddingTop: 8, paddingBottom: 16 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { color: '#9AA3AF', fontSize: 20, height: 25 },
  navIconActive: { color: COLORS.blue },
  navLabel: { color: '#9AA3AF', fontSize: 10, marginTop: 2 },
  navLabelActive: { color: COLORS.blue, fontWeight: '800' },
  loginRoot: { flex: 1, backgroundColor: COLORS.navy },
  loginHeader: { height: '38%', alignItems: 'center', justifyContent: 'center' },
  logoMark: { width: 64, height: 64, borderRadius: 18, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText: { color: COLORS.navy, fontWeight: '900', fontSize: 18 },
  loginBrand: { color: COLORS.white, fontWeight: '900', fontSize: 27 },
  loginSubtitle: { color: '#C8D5E3', fontSize: 12, marginTop: 4 },
  loginCard: { flex: 1, backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 28 },
  loginTitle: { color: COLORS.navy, fontSize: 21, fontWeight: '900', marginBottom: 24 },
  fieldLabel: { color: COLORS.text, fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 10 },
  input: { height: 50, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, backgroundColor: '#FAFBFD', paddingHorizontal: 14, color: COLORS.text },
  loginButton: { height: 52, borderRadius: 13, backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  loginButtonText: { color: COLORS.white, fontWeight: '800', fontSize: 15 },
  demoHint: { color: COLORS.muted, textAlign: 'center', fontSize: 11, marginTop: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 32, 51, 0.45)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 28, minHeight: 390 },
  modalHandle: { width: 42, height: 4, borderRadius: 2, backgroundColor: COLORS.line, alignSelf: 'center', marginVertical: 12 },
  modalTitle: { color: COLORS.navy, fontSize: 20, fontWeight: '900', textAlign: 'center', marginBottom: 18 },
  modalLabel: { color: COLORS.text, fontWeight: '800', marginTop: 8, marginBottom: 9 },
  lecturerChoice: { width: 210, height: 68, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, padding: 12, marginRight: 10, backgroundColor: COLORS.white },
  lecturerChoiceActive: { borderColor: COLORS.blue, backgroundColor: COLORS.blueLight },
  lecturerChoiceName: { color: COLORS.text, fontWeight: '800', fontSize: 13 },
  lecturerChoiceCourse: { color: COLORS.muted, fontSize: 11, marginTop: 5 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '23%', height: 42, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center' },
  slotActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  slotText: { color: COLORS.text, fontWeight: '700' },
  slotTextActive: { color: COLORS.white },
  modalPrimary: { height: 50, borderRadius: 12, backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  modalPrimaryText: { color: COLORS.white, fontWeight: '800' },
  successState: { alignItems: 'center', paddingVertical: 18 },
  successIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  successIconText: { color: COLORS.green, fontSize: 30, fontWeight: '900' },
  successTitle: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  successDetail: { color: COLORS.muted, fontSize: 12, marginTop: 6 },
  calendarHint: { color: COLORS.green, fontSize: 11, marginTop: 10 },
  calendarHeader: { marginBottom: 18 },
  calendarBackButton: { alignSelf: 'flex-start', paddingVertical: 6, marginBottom: 8 },
  calendarBackText: { color: COLORS.blue, fontSize: 13, fontWeight: '800' },
  calendarCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: COLORS.line },
  calendarMonthHeader: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  monthArrow: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  monthArrowText: { color: COLORS.navy, fontSize: 25, lineHeight: 28 },
  calendarMonthTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '900', textTransform: 'capitalize' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarWeekday: { width: '14.2857%', height: 32, alignItems: 'center', justifyContent: 'center' },
  calendarWeekdayText: { color: COLORS.muted, fontSize: 10, fontWeight: '800' },
  calendarDayCell: { width: '14.2857%', height: 52, alignItems: 'center', paddingTop: 3 },
  calendarDayNumber: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  calendarDayText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  calendarToday: { borderWidth: 1, borderColor: COLORS.blue },
  calendarTodayText: { color: COLORS.blue, fontWeight: '900' },
  calendarSelectedDay: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  calendarSelectedDayText: { color: COLORS.white },
  calendarDots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, height: 7 },
  calendarDot: { width: 5, height: 5, borderRadius: 3 },
  calendarEventsHeading: { color: COLORS.navy, fontSize: 15, fontWeight: '900', marginTop: 22, marginBottom: 10, textTransform: 'capitalize' },
  calendarEventCard: { minHeight: 70, flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: 13, borderWidth: 1, borderColor: COLORS.line, overflow: 'hidden', marginBottom: 8 },
  calendarEventStripe: { width: 4 },
  calendarEventInfo: { flex: 1, paddingHorizontal: 12, paddingVertical: 9 },
  calendarEventTime: { color: COLORS.blue, fontSize: 11, fontWeight: '900' },
  calendarEventTitle: { color: COLORS.text, fontSize: 12, fontWeight: '800', marginTop: 3 },
  calendarEventCategory: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  calendarEmpty: { backgroundColor: COLORS.white, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 8 },
  calendarLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16, marginBottom: 16 },
  calendarLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  calendarLegendText: { color: COLORS.muted, fontSize: 10 },
  cancelBookingButton: { marginTop: 14, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8, backgroundColor: COLORS.redLight },
  cancelBookingText: { color: COLORS.red, fontSize: 12, fontWeight: '800' },
  screenTitle: { color: COLORS.navy, fontSize: 23, fontWeight: '900' },
  screenSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  demoModeText: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 7 },
  chatRoot: { flex: 1, backgroundColor: COLORS.background, paddingBottom: 82 },
  chatHeader: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 48 : 20, paddingBottom: 12, backgroundColor: COLORS.white },
  chatHeaderSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  lecturerStrip: { maxHeight: 72, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.line, paddingHorizontal: 12 },
  lecturerMini: { flexDirection: 'row', alignItems: 'center', width: 210, height: 58, borderRadius: 12, marginRight: 8, paddingHorizontal: 8 },
  lecturerMiniActive: { backgroundColor: COLORS.blueLight },
  lecturerAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  lecturerAvatarText: { color: COLORS.white, fontWeight: '900' },
  lecturerName: { color: COLORS.text, fontWeight: '800', fontSize: 12 },
  lecturerCourse: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  chatNameBar: { height: 62, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  chatName: { color: COLORS.text, fontWeight: '800', fontSize: 13 },
  chatStatus: { color: COLORS.green, fontSize: 10, marginTop: 3 },
  chatLecturerIdentity: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  messageList: { flex: 1 },
  messageContent: { padding: 16, paddingBottom: 20 },
  messageBubble: { maxWidth: '82%', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 10 },
  lecturerMessage: { alignSelf: 'flex-start', backgroundColor: COLORS.white, borderBottomLeftRadius: 4 },
  myMessage: { alignSelf: 'flex-end', backgroundColor: COLORS.blue, borderBottomRightRadius: 4 },
  messageText: { color: COLORS.text, fontSize: 13, lineHeight: 19 },
  myMessageText: { color: COLORS.white },
  messageTime: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  myMessageTime: { color: '#DDE9FB', textAlign: 'right' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.line, paddingHorizontal: 12, paddingVertical: 9 },
  composerInput: { flex: 1, maxHeight: 90, minHeight: 44, borderRadius: 22, backgroundColor: COLORS.background, paddingHorizontal: 15, paddingTop: 11, color: COLORS.text, fontSize: 13 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  sendButtonText: { color: COLORS.white, fontSize: 17 },
  paymentStatusCard: { backgroundColor: COLORS.redLight, borderRadius: 18, padding: 16, marginTop: 18, borderWidth: 1, borderColor: '#FFD3D3' },
  paymentStatusPaid: { backgroundColor: COLORS.greenLight, borderColor: '#C8EBDF' },
  paymentStatusTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentStatusLabel: { color: COLORS.muted, fontSize: 12 },
  paymentStatus: { fontSize: 20, fontWeight: '900', marginTop: 5 },
  paymentBadge: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.red, alignItems: 'center', justifyContent: 'center' },
  paymentBadgePaid: { backgroundColor: '#CBEEE2' },
  paymentBadgeText: { color: COLORS.white, fontWeight: '900', fontSize: 18 },
  paymentAmount: { color: COLORS.navy, fontSize: 27, fontWeight: '900', marginTop: 18 },
  paymentDue: { color: COLORS.muted, fontSize: 11, marginTop: 5 },
  paymentDetailCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginTop: 16 },
  paymentDetailTitle: { color: COLORS.navy, fontWeight: '800', fontSize: 15, marginBottom: 8 },
  paymentEditInput: { height: 48, borderRadius: 10, borderWidth: 1, borderColor: COLORS.line, backgroundColor: '#FAFBFD', paddingHorizontal: 12, color: COLORS.text, fontSize: 14, marginBottom: 8 },
  paymentEditButton: { alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 9, backgroundColor: COLORS.blueLight, marginTop: 12 },
  paymentEditButtonText: { color: COLORS.blue, fontSize: 12, fontWeight: '800' },
  paymentCancelEdit: { alignItems: 'center', paddingVertical: 12 },
  paymentCancelEditText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  paymentPortalButton: { minHeight: 48, borderRadius: 13, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  paymentPortalButtonText: { color: COLORS.blue, fontSize: 13, fontWeight: '800' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  detailLabel: { color: COLORS.muted, fontSize: 12 },
  detailAmount: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  detailTotal: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 14 },
  detailTotalLabel: { color: COLORS.text, fontWeight: '800' },
  detailTotalAmount: { color: COLORS.navy, fontWeight: '900', fontSize: 16 },
  payButton: { height: 52, borderRadius: 13, backgroundColor: COLORS.blue, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  payButtonPaid: { backgroundColor: COLORS.muted },
  payButtonText: { color: COLORS.white, fontWeight: '800' },
  linksList: { marginTop: 18, gap: 10 },
  linkCard: { height: 78, borderRadius: 16, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  linkIcon: { width: 48, height: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  linkIconText: { fontSize: 18, fontWeight: '900' },
  linkTextWrap: { flex: 1, marginLeft: 12 },
  linkTitle: { color: COLORS.text, fontWeight: '800', fontSize: 14 },
  linkSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  linkArrow: { color: COLORS.blue, fontSize: 18, marginRight: 4 },
});
