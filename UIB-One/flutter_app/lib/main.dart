import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initializeDateFormatting();
  runApp(const UibOneApp());
}

const _navy = Color(0xFF17324D);
const _blue = Color(0xFF2F80ED);
const _green = Color(0xFF27A17A);
const _orange = Color(0xFFF2994A);
const _purple = Color(0xFF8B5CF6);
const _ink = Color(0xFF243447);
const _muted = Color(0xFF65758B);
const _line = Color(0xFFDCE4ED);
const _background = Color(0xFFF4F7FB);

const _lecturers = <Lecturer>[
  Lecturer('Dr. J. Pratama', 'Mobile Programming'),
  Lecturer('Sari Wijaya, M.Kom', 'Data Structures'),
  Lecturer('R. Kurniawan', 'Database Systems'),
];

const _portalLinks = <PortalLink>[
  PortalLink('My Portal', 'Pembayaran, KRS, dan akademik',
      'https://myportal.uib.ac.id'),
  PortalLink('UIB E-learning', 'Materi dan tugas kuliah',
      'https://elearning.uib.ac.id'),
  PortalLink('UIB Library', 'Koleksi dan layanan perpustakaan',
      'https://library.uib.ac.id'),
  PortalLink('UIB Website', 'Berita dan informasi kampus',
      'https://www.uib.ac.id'),
];

const _translations = <String, Map<String, String>>{
  'id': {
    'login': 'Masuk ke UIB-One',
    'studentId': 'NIM / ID Mahasiswa',
    'password': 'Kata Sandi',
    'signIn': 'Masuk',
    'demoHint': 'Mode demo: isi data apa pun; akun UIB tidak diverifikasi.',
    'required': 'Lengkapi kolom berikut sebelum masuk: {fields}.',
    'home': 'Beranda',
    'reminders': 'Pengingat',
    'chat': 'Chat',
    'payments': 'Pembayaran',
    'links': 'Link',
    'settings': 'Pengaturan',
    'language': 'Bahasa',
    'profile': 'Profil',
    'logout': 'Keluar dari Akun',
    'student': 'Mahasiswa UIB',
    'greetingMorning': 'Selamat pagi',
    'greetingAfternoon': 'Selamat siang',
    'greetingEvening': 'Selamat sore',
    'greetingNight': 'Selamat malam',
    'studyProgram': 'Program Studi',
    'semester': 'Semester',
    'email': 'Email',
    'today': 'Ringkasan Hari Ini',
    'tasks': 'Tugas mendatang',
    'messages': 'Pesan dosen',
    'agenda': 'Agenda Akademik',
    'seeAll': 'Lihat semua',
    'quickAccess': 'Akses Cepat',
    'consultation': 'Konsultasi',
    'paymentDeadline': 'Pembayaran Semester',
    'unpaid': 'Belum Lunas',
    'paid': 'Sudah Dibayar',
    'dueToday': 'Jatuh tempo hari ini',
    'daysLeft': 'Sisa {days} hari',
    'overdue': 'Terlambat {days} hari',
    'noAgenda': 'Belum ada agenda',
    'information': 'Informasi',
    'close': 'Tutup',
    'categoryTask': 'Tugas',
    'categoryPayment': 'Pembayaran',
    'categoryKrs': 'KRS',
    'categoryConsultation': 'Konsultasi',
    'addReminder': 'Tambah Pengingat',
    'reminderTitle': 'Judul pengingat',
    'category': 'Kategori',
    'date': 'Tanggal',
    'time': 'Waktu',
    'save': 'Simpan',
    'cancel': 'Batalkan',
    'delete': 'Hapus',
    'markDone': 'Tandai selesai',
    'markOpen': 'Tandai belum selesai',
    'noReminders': 'Belum ada pengingat. Tambahkan tugas atau tenggat penting.',
    'demoMode': 'Mode prototype - data demo tersimpan di perangkat ini',
    'calendar': 'Kalender',
    'noEvents': 'Tidak ada agenda pada tanggal ini.',
    'consultationDemo':
        'Demo lokal: booking tidak dikirim ke dosen dan hanya tersimpan di perangkat ini.',
    'chooseLecturer': 'Pilih dosen',
    'dateTime': 'Tanggal dan waktu',
    'quickTimes': 'Atau pilih waktu cepat',
    'addSchedule': 'Tambah Jadwal',
    'activeSchedule': 'Jadwal Aktif',
    'chatTitle': 'Chat Akademik',
    'chatLocal': 'Chat demo lokal; pesan tersimpan di perangkat ini',
    'chatPlaceholder': 'Tulis pesan akademik...',
    'now': 'Sekarang',
    'active': 'Aktif',
    'tapProfile': 'Ketuk untuk profil',
    'consultationHours': 'Jam Konsultasi',
    'course': 'Mata Kuliah',
    'room': 'Ruang',
    'paymentStatus': 'Status pembayaran semester aktif',
    'billDetails': 'Rincian Tagihan',
    'feeAmount': 'Jumlah tagihan (Rp)',
    'dueDate': 'Tanggal jatuh tempo',
    'editFee': 'Ubah data tagihan',
    'saveFee': 'Simpan data tagihan',
    'recordPayment': 'Catat Pembayaran (Demo)',
    'cancelPayment': 'Batalkan Status Bayar (Demo)',
    'openPortal': 'Buka portal pembayaran UIB',
    'invalidFee': 'Masukkan jumlah positif dan tanggal YYYY-MM-DD yang valid.',
    'externalError': 'Tautan tidak dapat dibuka.',
    'linksSubtitle': 'Semua tautan penting dalam satu tempat',
    'send': 'Kirim',
    'invalidReminder': 'Isi judul, tanggal YYYY-MM-DD, dan waktu HH:MM yang valid di masa depan.',
    'invalidBooking': 'Pilih tanggal dan waktu konsultasi yang valid di masa depan.',
    'bookingAdded': 'Permintaan demo ditambahkan ke kalender dalam aplikasi.',
    'storageError': 'Data demo tidak dapat disimpan di perangkat.',
    'loadError': 'Sebagian data demo lokal tidak dapat dimuat.',
    'paymentSemester': 'Semester Ganjil 2026/2027',
  },
  'en': {
    'login': 'Sign in to UIB-One',
    'studentId': 'Student ID',
    'password': 'Password',
    'signIn': 'Sign In',
    'demoHint': 'Demo mode: enter anything; UIB accounts are not verified.',
    'required': 'Complete these fields before signing in: {fields}.',
    'home': 'Home',
    'reminders': 'Reminders',
    'chat': 'Chat',
    'payments': 'Payments',
    'links': 'Links',
    'settings': 'Settings',
    'language': 'Language',
    'profile': 'Profile',
    'logout': 'Sign Out',
    'student': 'UIB Student',
    'greetingMorning': 'Good morning',
    'greetingAfternoon': 'Good afternoon',
    'greetingEvening': 'Good evening',
    'greetingNight': 'Good evening',
    'studyProgram': 'Study Program',
    'semester': 'Semester',
    'email': 'Email',
    'today': "Today's Summary",
    'tasks': 'Upcoming assignments',
    'messages': 'Lecturer messages',
    'agenda': 'Academic Agenda',
    'seeAll': 'See all',
    'quickAccess': 'Quick Access',
    'consultation': 'Consultation',
    'paymentDeadline': 'Semester Payment',
    'unpaid': 'Unpaid',
    'paid': 'Paid',
    'dueToday': 'Due today',
    'daysLeft': '{days} days remaining',
    'overdue': '{days} days overdue',
    'noAgenda': 'No agenda',
    'information': 'Information',
    'close': 'Close',
    'categoryTask': 'Assignment',
    'categoryPayment': 'Payment',
    'categoryKrs': 'Course Registration',
    'categoryConsultation': 'Consultation',
    'addReminder': 'Add Reminder',
    'reminderTitle': 'Reminder title',
    'category': 'Category',
    'date': 'Date',
    'time': 'Time',
    'save': 'Save',
    'cancel': 'Cancel',
    'delete': 'Delete',
    'markDone': 'Mark complete',
    'markOpen': 'Mark incomplete',
    'noReminders': 'No reminders yet. Add an assignment or important deadline.',
    'demoMode': 'Prototype mode - demo data is stored on this device',
    'calendar': 'Calendar',
    'noEvents': 'No events on this date.',
    'consultationDemo': 'Local demo: bookings are not sent to lecturers.',
    'chooseLecturer': 'Choose lecturer',
    'dateTime': 'Date and time',
    'quickTimes': 'Or choose a quick time',
    'addSchedule': 'Add Schedule',
    'activeSchedule': 'Active Schedule',
    'chatTitle': 'Academic Chat',
    'chatLocal': 'Local demo chat; messages stay on this device',
    'chatPlaceholder': 'Write an academic message...',
    'now': 'Now',
    'active': 'Active',
    'tapProfile': 'Tap for profile',
    'consultationHours': 'Consultation Hours',
    'course': 'Course',
    'room': 'Room',
    'paymentStatus': 'Current semester payment status',
    'billDetails': 'Bill Details',
    'feeAmount': 'Fee amount (IDR)',
    'dueDate': 'Due date',
    'editFee': 'Edit fee details',
    'saveFee': 'Save fee details',
    'recordPayment': 'Record Payment (Demo)',
    'cancelPayment': 'Cancel Payment Status (Demo)',
    'openPortal': 'Open UIB payment portal',
    'invalidFee': 'Enter a positive amount and a valid YYYY-MM-DD date.',
    'externalError': 'The link could not be opened.',
    'linksSubtitle': 'All important campus links in one place',
    'send': 'Send',
    'invalidReminder': 'Enter a title and a valid future date (YYYY-MM-DD) and time (HH:MM).',
    'invalidBooking': 'Choose a valid consultation date and time in the future.',
    'bookingAdded': 'Demo request added to the in-app calendar.',
    'storageError': 'Demo data could not be saved on this device.',
    'loadError': 'Some local demo data could not be loaded.',
    'paymentSemester': 'Odd Semester 2026/2027',
  },
  'zh': {
    'login': '登录 UIB-One', 'studentId': '学生编号', 'password': '密码',
    'signIn': '登录', 'demoHint': '演示模式：可输入任意内容；不会验证UIB账户。',
    'required': '请填写后再登录：{fields}。', 'home': '首页', 'reminders': '提醒',
    'chat': '聊天', 'payments': '付款', 'links': '链接', 'settings': '设置',
    'language': '语言', 'profile': '个人资料', 'logout': '退出账户',
    'student': 'UIB学生', 'studyProgram': '学习项目', 'semester': '学期',
    'greetingMorning': '早上好', 'greetingAfternoon': '下午好',
    'greetingEvening': '晚上好', 'greetingNight': '晚安',
    'email': '电子邮件', 'today': '今日摘要', 'tasks': '待完成作业',
    'messages': '讲师消息', 'agenda': '学术日程', 'seeAll': '查看全部',
    'quickAccess': '快捷入口', 'consultation': '咨询', 'paymentDeadline': '学期付款',
    'unpaid': '未付款', 'paid': '已付款', 'dueToday': '今天到期',
    'daysLeft': '剩余{days}天', 'overdue': '已逾期{days}天', 'noAgenda': '暂无日程',
    'information': '信息', 'close': '关闭', 'categoryTask': '作业',
    'categoryPayment': '付款', 'categoryKrs': '课程注册', 'categoryConsultation': '咨询',
    'addReminder': '添加提醒', 'reminderTitle': '提醒标题', 'category': '类别',
    'date': '日期', 'time': '时间', 'save': '保存', 'cancel': '取消',
    'delete': '删除', 'markDone': '标记为完成', 'markOpen': '标记为未完成',
    'noReminders': '暂无提醒。添加作业或重要截止日期。',
    'demoMode': '原型演示 - 数据保存在此设备', 'calendar': '日历',
    'noEvents': '此日期没有日程。', 'consultationDemo': '本地演示：预约不会发送给讲师。',
    'chooseLecturer': '选择讲师', 'dateTime': '日期和时间', 'quickTimes': '或选择快捷时间',
    'addSchedule': '添加日程', 'activeSchedule': '有效预约', 'chatTitle': '学术聊天',
    'chatLocal': '本地演示聊天；消息保存在此设备', 'chatPlaceholder': '输入学术消息...',
    'now': '刚刚', 'active': '在线', 'tapProfile': '点击查看资料',
    'consultationHours': '咨询时间', 'course': '课程', 'room': '教室',
    'paymentStatus': '当前学期付款状态', 'billDetails': '账单明细',
    'feeAmount': '费用金额（印尼盾）', 'dueDate': '到期日', 'editFee': '编辑费用信息',
    'saveFee': '保存费用信息', 'recordPayment': '记录付款（演示）',
    'cancelPayment': '取消付款状态（演示）', 'openPortal': '打开UIB缴费门户',
    'invalidFee': '请输入正数金额和有效日期。', 'externalError': '无法打开链接。',
    'linksSubtitle': '在一个位置查看所有重要校园链接', 'send': '发送',
    'invalidReminder': '请输入标题以及有效的未来日期和时间。',
    'invalidBooking': '请选择有效的未来咨询日期和时间。',
    'bookingAdded': '演示预约已添加到应用日历。',
    'storageError': '无法在此设备保存演示数据。', 'loadError': '无法加载部分本地演示数据。',
    'paymentSemester': '2026/2027第一学期',
  },
  'ja': {
    'login': 'UIB-Oneにログイン', 'studentId': '学生番号', 'password': 'パスワード',
    'signIn': 'ログイン', 'demoHint': 'デモ：任意の内容を入力できます。UIBアカウントは検証されません。',
    'required': 'ログイン前に入力してください：{fields}。', 'home': 'ホーム',
    'reminders': 'リマインダー', 'chat': 'チャット', 'payments': '支払い',
    'links': 'リンク', 'settings': '設定', 'language': '言語', 'profile': 'プロフィール',
    'logout': 'ログアウト', 'student': 'UIB学生', 'studyProgram': '専攻',
    'greetingMorning': 'おはようございます', 'greetingAfternoon': 'こんにちは',
    'greetingEvening': 'こんばんは', 'greetingNight': 'おやすみなさい',
    'semester': '学期', 'email': 'メール', 'today': '今日の概要',
    'tasks': '今後の課題', 'messages': '講師からのメッセージ',
    'agenda': '学業予定', 'seeAll': 'すべて表示', 'quickAccess': 'クイックアクセス',
    'consultation': '相談', 'paymentDeadline': '学期の支払い', 'unpaid': '未払い',
    'paid': '支払い済み', 'dueToday': '本日が期限', 'daysLeft': '残り{days}日',
    'overdue': '{days}日超過', 'noAgenda': '予定はありません',
    'information': '情報', 'close': '閉じる', 'categoryTask': '課題',
    'categoryPayment': '支払い', 'categoryKrs': '履修登録', 'categoryConsultation': '相談',
    'addReminder': 'リマインダーを追加', 'reminderTitle': 'タイトル', 'category': 'カテゴリ',
    'date': '日付', 'time': '時間', 'save': '保存', 'cancel': 'キャンセル',
    'delete': '削除', 'markDone': '完了にする', 'markOpen': '未完了に戻す',
    'noReminders': 'リマインダーはありません。課題や期限を追加してください。',
    'demoMode': 'プロトタイプ - データはこの端末に保存されます',
    'calendar': 'カレンダー', 'noEvents': 'この日の予定はありません。',
    'consultationDemo': 'ローカルデモ：予約は講師に送信されません。',
    'chooseLecturer': '講師を選択', 'dateTime': '日付と時間', 'quickTimes': 'または時間を選択',
    'addSchedule': '予定を追加', 'activeSchedule': '予約済み日程',
    'chatTitle': '学術チャット', 'chatLocal': 'ローカルデモチャット・メッセージはこの端末に保存',
    'chatPlaceholder': '学術メッセージを入力...', 'now': '今', 'active': 'オンライン',
    'tapProfile': 'タップしてプロフィール表示', 'consultationHours': '相談時間',
    'course': '科目', 'room': '教室', 'paymentStatus': '現在の学期の支払い状況',
    'billDetails': '請求明細', 'feeAmount': '請求額（IDR）', 'dueDate': '期限',
    'editFee': '請求情報を編集', 'saveFee': '請求情報を保存',
    'recordPayment': '支払いを記録（デモ）', 'cancelPayment': '支払い状態を取消（デモ）',
    'openPortal': 'UIB支払いポータルを開く', 'invalidFee': '正の金額と有効な日付を入力してください。',
    'externalError': 'リンクを開けません。', 'linksSubtitle': '重要なキャンパスリンク',
    'send': '送信', 'invalidReminder': 'タイトルと有効な未来の日付・時間を入力してください。',
    'invalidBooking': '有効な未来の相談日時を選択してください。',
    'bookingAdded': 'デモ予約をアプリ内カレンダーに追加しました。',
    'storageError': 'デモデータを保存できません。', 'loadError': 'ローカルデータを読み込めません。',
    'paymentSemester': '2026/2027年度前期',
  },
  'ko': {
    'login': 'UIB-One 로그인', 'studentId': '학생 ID', 'password': '비밀번호',
    'signIn': '로그인', 'demoHint': '데모 모드: 임의 입력 가능; UIB 계정은 확인하지 않습니다.',
    'required': '로그인 전에 입력하세요: {fields}.', 'home': '홈', 'reminders': '알림',
    'chat': '채팅', 'payments': '결제', 'links': '링크', 'settings': '설정',
    'language': '언어', 'profile': '프로필', 'logout': '로그아웃', 'student': 'UIB 학생',
    'greetingMorning': '좋은 아침입니다', 'greetingAfternoon': '안녕하세요',
    'greetingEvening': '좋은 저녁입니다', 'greetingNight': '안녕히 주무세요',
    'studyProgram': '전공', 'semester': '학기', 'email': '이메일', 'today': '오늘 요약',
    'tasks': '예정된 과제', 'messages': '교수 메시지', 'agenda': '학사 일정',
    'seeAll': '모두 보기', 'quickAccess': '빠른 실행', 'consultation': '상담',
    'paymentDeadline': '학기 등록금', 'unpaid': '미납', 'paid': '납부 완료',
    'dueToday': '오늘 마감', 'daysLeft': '{days}일 남음', 'overdue': '{days}일 지남',
    'noAgenda': '일정 없음', 'information': '정보', 'close': '닫기',
    'categoryTask': '과제', 'categoryPayment': '결제', 'categoryKrs': '수강 신청',
    'categoryConsultation': '상담', 'addReminder': '알림 추가', 'reminderTitle': '알림 제목',
    'category': '분류', 'date': '날짜', 'time': '시간', 'save': '저장',
    'cancel': '취소', 'delete': '삭제', 'markDone': '완료 표시',
    'markOpen': '미완료로 표시', 'noReminders': '알림이 없습니다. 과제나 마감일을 추가하세요.',
    'demoMode': '프로토타입 - 데이터는 이 기기에 저장됩니다', 'calendar': '캘린더',
    'noEvents': '선택한 날짜에 일정이 없습니다.', 'consultationDemo': '로컬 데모: 예약은 교수에게 전송되지 않습니다.',
    'chooseLecturer': '교수 선택', 'dateTime': '날짜 및 시간', 'quickTimes': '빠른 시간 선택',
    'addSchedule': '일정 추가', 'activeSchedule': '예약 일정', 'chatTitle': '학업 채팅',
    'chatLocal': '로컬 데모 채팅 · 메시지는 이 기기에 저장됩니다',
    'chatPlaceholder': '학업 메시지를 입력하세요...', 'now': '지금', 'active': '온라인',
    'tapProfile': '프로필 보기', 'consultationHours': '상담 시간', 'course': '과목',
    'room': '강의실', 'paymentStatus': '현재 학기 납부 상태', 'billDetails': '청구 내역',
    'feeAmount': '청구 금액(IDR)', 'dueDate': '마감일', 'editFee': '청구 정보 수정',
    'saveFee': '청구 정보 저장', 'recordPayment': '납부 기록(데모)',
    'cancelPayment': '납부 상태 취소(데모)', 'openPortal': 'UIB 결제 포털 열기',
    'invalidFee': '양수 금액과 유효한 날짜를 입력하세요.', 'externalError': '링크를 열 수 없습니다.',
    'linksSubtitle': '중요한 캠퍼스 링크 모음', 'send': '보내기',
    'invalidReminder': '제목과 유효한 미래 날짜 및 시간을 입력하세요.',
    'invalidBooking': '유효한 미래 상담 날짜와 시간을 선택하세요.',
    'bookingAdded': '데모 예약이 앱 캘린더에 추가되었습니다.',
    'storageError': '데모 데이터를 저장할 수 없습니다.', 'loadError': '일부 로컬 데이터를 불러올 수 없습니다.',
    'paymentSemester': '2026/2027 1학기',
  },
};

class Lecturer {
  const Lecturer(this.name, this.course);
  final String name;
  final String course;
}

class PortalLink {
  const PortalLink(this.title, this.subtitle, this.url);
  final String title;
  final String subtitle;
  final String url;
}

class Reminder {
  const Reminder({
    required this.id,
    required this.title,
    required this.category,
    required this.date,
    required this.time,
    this.completed = false,
  });
  final String id;
  final String title;
  final String category;
  final String date;
  final String time;
  final bool completed;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'category': category,
        'date': date,
        'time': time,
        'completed': completed,
      };

  factory Reminder.fromJson(Map<String, dynamic> json) => Reminder(
        id: json['id'] as String,
        title: json['title'] as String,
        category: json['category'] as String,
        date: json['date'] as String,
        time: json['time'] as String,
        completed: json['completed'] as bool? ?? false,
      );
}

class Booking {
  const Booking({
    required this.id,
    required this.lecturer,
    required this.date,
    required this.time,
  });
  final String id;
  final String lecturer;
  final String date;
  final String time;

  Map<String, Object?> toJson() => {
        'id': id,
        'lecturer': lecturer,
        'date': date,
        'time': time,
      };

  factory Booking.fromJson(Map<String, dynamic> json) => Booking(
        id: json['id'] as String,
        lecturer: json['lecturer'] as String,
        date: json['date'] as String,
        time: json['time'] as String,
      );
}

class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.from,
    required this.text,
    required this.time,
  });
  final int id;
  final String from;
  final String text;
  final String time;

  Map<String, Object?> toJson() => {
        'id': id,
        'from': from,
        'text': text,
        'time': time,
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as int,
        from: json['from'] as String,
        text: json['text'] as String,
        time: json['time'] as String,
      );
}

class PaymentRecord {
  const PaymentRecord({
    required this.amount,
    required this.dueDate,
    required this.paid,
    this.paidDate,
  });
  final int amount;
  final String dueDate;
  final bool paid;
  final String? paidDate;

  Map<String, Object?> toJson() => {
        'amount': amount,
        'dueDate': dueDate,
        'paid': paid,
        'paidDate': paidDate,
      };

  factory PaymentRecord.fromJson(Map<String, dynamic> json) => PaymentRecord(
        amount: json['amount'] as int,
        dueDate: json['dueDate'] as String,
        paid: json['paid'] as bool,
        paidDate: json['paidDate'] as String?,
      );
}

class AgendaEntry {
  const AgendaEntry({
    required this.title,
    required this.detail,
    required this.category,
    required this.date,
    this.time = '',
    this.completed = false,
  });
  final String title;
  final String detail;
  final String category;
  final String date;
  final String time;
  final bool completed;
}

class UibOneApp extends StatelessWidget {
  const UibOneApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'UIB-One',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(seedColor: _blue),
          scaffoldBackgroundColor: _background,
          appBarTheme: const AppBarTheme(
            backgroundColor: Colors.white,
            foregroundColor: _navy,
            elevation: 0,
          ),
        ),
        home: const UibOneHome(),
      );
}

class UibOneHome extends StatefulWidget {
  const UibOneHome({super.key});

  @override
  State<UibOneHome> createState() => _UibOneHomeState();
}

class _UibOneHomeState extends State<UibOneHome> {
  static const _remindersKey = 'uib-one-reminders';
  static const _bookingsKey = 'uib-one-consultation-bookings';
  static const _messagesKey = 'uib-one-chat-messages';
  static const _readKey = 'uib-one-chat-last-read';
  static const _paymentKey = 'uib-one-payment-record';

  final _studentController = TextEditingController();
  final _passwordController = TextEditingController();
  final _chatController = TextEditingController();
  final _preferences = SharedPreferencesAsync();
  bool _loggedIn = false;
  bool _loading = true;
  int _tab = 0;
  int _selectedChat = 0;
  String _language = 'id';
  List<Reminder> _reminders = [];
  List<Booking> _bookings = [];
  Map<String, List<ChatMessage>> _messages = {};
  Map<String, int> _lastRead = {};
  PaymentRecord? _payment;
  DateTime _calendarMonth = DateTime(DateTime.now().year, DateTime.now().month);
  DateTime _calendarDate = DateUtils.dateOnly(DateTime.now());
  String _reminderCategory = 'Tugas';

  String tr(String key, [Map<String, String> values = const {}]) {
    var value = _translations[_language]?[key] ?? _translations['id']![key] ?? key;
    values.forEach((name, replacement) {
      value = value.replaceAll('{$name}', replacement);
    });
    return value;
  }

  String get _locale => switch (_language) {
        'en' => 'en_US',
        'zh' => 'zh_CN',
        'ja' => 'ja_JP',
        'ko' => 'ko_KR',
        _ => 'id_ID',
      };

  String _categoryLabel(String category) => tr(switch (category) {
        'Tugas' => 'categoryTask',
        'Pembayaran' => 'categoryPayment',
        'KRS' => 'categoryKrs',
        _ => 'categoryConsultation',
      });

  Color _categoryColor(String category) => switch (category) {
        'Tugas' => _blue,
        'Pembayaran' => _orange,
        'KRS' => _purple,
        _ => _green,
      };

  @override
  void initState() {
    super.initState();
    _loadLocalData();
  }

  @override
  void dispose() {
    _studentController.dispose();
    _passwordController.dispose();
    _chatController.dispose();
    super.dispose();
  }

  Future<void> _loadLocalData() async {
    try {
      final storedReminders = await _preferences.getString(_remindersKey);
      final storedBookings = await _preferences.getString(_bookingsKey);
      final storedMessages = await _preferences.getString(_messagesKey);
      final storedRead = await _preferences.getString(_readKey);
      final storedPayment = await _preferences.getString(_paymentKey);
      final now = DateTime.now();
      final reminders = storedReminders == null
          ? <Reminder>[
              Reminder(
                id: 'demo-assignment',
                title: 'Kumpulkan laporan Mobile Programming',
                category: 'Tugas',
                date: _dateKey(now.add(const Duration(days: 10))),
                time: '09:00',
              ),
              Reminder(
                id: 'demo-payment',
                title: 'Bayar biaya semester',
                category: 'Pembayaran',
                date: _dateKey(now.add(const Duration(days: 14))),
                time: '08:00',
              ),
            ]
          : (jsonDecode(storedReminders) as List)
              .map((item) =>
                  Reminder.fromJson(Map<String, dynamic>.from(item as Map)))
              .toList();
      final bookings = storedBookings == null
          ? <Booking>[]
          : (jsonDecode(storedBookings) as List)
              .map((item) =>
                  Booking.fromJson(Map<String, dynamic>.from(item as Map)))
              .toList();
      final messages = storedMessages == null
          ? _sampleMessages()
          : _decodeMessages(jsonDecode(storedMessages));
      final read = storedRead == null
          ? <String, int>{}
          : Map<String, int>.from(jsonDecode(storedRead) as Map);
      final payment = storedPayment == null
          ? PaymentRecord(
              amount: 4800000,
              dueDate: _dateKey(now.add(const Duration(days: 3))),
              paid: false,
            )
          : PaymentRecord.fromJson(
              Map<String, dynamic>.from(jsonDecode(storedPayment) as Map));
      if (!mounted) return;
      setState(() {
        _reminders = reminders;
        _bookings = bookings;
        _messages = messages;
        _lastRead = read;
        _payment = payment;
        _loading = false;
      });
      if (storedReminders == null) _saveReminders();
      if (storedMessages == null) _saveMessages();
      if (storedPayment == null) _savePayment();
    } catch (error, stackTrace) {
      debugPrint('Failed to load local UIB-One demo data: $error\n$stackTrace');
      if (!mounted) return;
      setState(() => _loading = false);
      _showMessage(tr('loadError'));
    }
  }

  Map<String, List<ChatMessage>> _decodeMessages(Object? data) {
    if (data is! Map) throw const FormatException('Chat data must be a map.');
    return data.map((key, value) {
      if (value is! List) throw const FormatException('Invalid chat thread.');
      return MapEntry(
        key.toString(),
        value
            .map((item) =>
                ChatMessage.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList(),
      );
    });
  }

  Map<String, List<ChatMessage>> _sampleMessages() => {
        _lecturers[0].name: const [
          ChatMessage(
              id: 1,
              from: 'lecturer',
              text: 'Selamat siang, ada yang bisa saya bantu?',
              time: '09:40'),
          ChatMessage(
              id: 2,
              from: 'me',
              text: 'Pak, saya ingin konsultasi mengenai tugas Mobile Programming.',
              time: '09:42'),
          ChatMessage(
              id: 3,
              from: 'lecturer',
              text: 'Silakan pilih salah satu jadwal konsultasi di aplikasi.',
              time: '09:45'),
        ],
        _lecturers[1].name: const [
          ChatMessage(
              id: 11,
              from: 'lecturer',
              text: 'Halo Jefri, tugas Struktur Data sudah dapat dibicarakan.',
              time: '08:15'),
        ],
        _lecturers[2].name: const [
          ChatMessage(
              id: 21,
              from: 'me',
              text: 'Pak, saya sudah mengumpulkan ERD final.',
              time: 'Kemarin'),
          ChatMessage(
              id: 22,
              from: 'lecturer',
              text: 'Baik Jefri, saya akan segera meninjaunya.',
              time: 'Kemarin'),
        ],
      };

  Future<void> _save(String key, Object? data) async {
    try {
      await _preferences.setString(key, jsonEncode(data));
    } catch (error, stackTrace) {
      debugPrint('Failed to save $key: $error\n$stackTrace');
      if (mounted) _showMessage(tr('storageError'));
    }
  }

  void _saveReminders() =>
      _save(_remindersKey, _reminders.map((item) => item.toJson()).toList());
  void _saveBookings() =>
      _save(_bookingsKey, _bookings.map((item) => item.toJson()).toList());
  void _saveMessages() => _save(
      _messagesKey,
      _messages.map((key, value) => MapEntry(
          key, value.map((message) => message.toJson()).toList())));
  void _saveRead() => _save(_readKey, _lastRead);
  void _savePayment() {
    final payment = _payment;
    if (payment != null) _save(_paymentKey, payment.toJson());
  }

  String _dateKey(DateTime date) =>
      '${date.year.toString().padLeft(4, '0')}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';

  DateTime? _parseDateTime(String date, String time) {
    final dateMatch = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$').firstMatch(date);
    final timeMatch = RegExp(r'^([01]\d|2[0-3]):([0-5]\d)$').firstMatch(time);
    if (dateMatch == null || timeMatch == null) return null;
    final year = int.parse(dateMatch[1]!);
    final month = int.parse(dateMatch[2]!);
    final day = int.parse(dateMatch[3]!);
    final hour = int.parse(timeMatch[1]!);
    final minute = int.parse(timeMatch[2]!);
    final value = DateTime(year, month, day, hour, minute);
    if (value.year != year ||
        value.month != month ||
        value.day != day ||
        value.hour != hour ||
        value.minute != minute) {
      return null;
    }
    return value;
  }

  String _formatDate(String value) {
    final date = DateTime.tryParse(value);
    return date == null ? value : DateFormat.yMMMd(_locale).format(date);
  }

  int get _unreadCount {
    return _messages.entries.fold(0, (total, entry) {
      return total +
          entry.value
              .where((message) =>
                  message.from == 'lecturer' &&
                  message.id > (_lastRead[entry.key] ?? 0))
              .length;
    });
  }

  List<AgendaEntry> get _agenda {
    final entries = <AgendaEntry>[
      for (final item in _reminders)
        if (!item.completed)
          AgendaEntry(
            title: item.title,
            detail: '${_categoryLabel(item.category)} · ${item.time}',
            category: item.category,
            date: item.date,
            time: item.time,
          ),
      for (final booking in _bookings)
        AgendaEntry(
          title: '${tr('consultation')}: ${_lecturer(booking.lecturer).course}',
          detail: '${booking.lecturer} · ${booking.time}',
          category: 'Konsultasi',
          date: booking.date,
          time: booking.time,
        ),
      if (_payment != null && !_payment!.paid)
        AgendaEntry(
          title: tr('paymentDeadline'),
          detail: '${tr('feeAmount')}: Rp${NumberFormat.decimalPattern(_locale).format(_payment!.amount)}',
          category: 'Pembayaran',
          date: _payment!.dueDate,
        ),
    ];
    entries.sort((a, b) {
      final byDate = a.date.compareTo(b.date);
      return byDate != 0 ? byDate : a.time.compareTo(b.time);
    });
    return entries;
  }

  List<AgendaEntry> get _calendarEvents => [
        for (final item in _reminders)
          AgendaEntry(
            title: item.title,
            detail: item.time,
            category: item.category,
            date: item.date,
            time: item.time,
            completed: item.completed,
          ),
        for (final booking in _bookings)
          AgendaEntry(
            title: '${tr('consultation')}: ${booking.lecturer}',
            detail: booking.time,
            category: 'Konsultasi',
            date: booking.date,
            time: booking.time,
          ),
      ];

  Lecturer _lecturer(String name) => _lecturers.firstWhere(
        (item) => item.name == name,
        orElse: () => _lecturers.first,
      );

  void _showMessage(String message) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  void _login() {
    final missing = <String>[];
    if (_studentController.text.trim().isEmpty) {
      missing.add(tr('studentId'));
    }
    if (_passwordController.text.trim().isEmpty) {
      missing.add(tr('password'));
    }
    if (missing.isNotEmpty) {
      _showMessage(tr('required', {'fields': missing.join(', ')}));
      return;
    }
    setState(() => _loggedIn = true);
  }

  void _openChat() {
    _markRead(_lecturers[_selectedChat].name);
    setState(() => _tab = 2);
  }

  void _selectChat(int index) {
    setState(() => _selectedChat = index);
    _markRead(_lecturers[index].name);
  }

  void _markRead(String lecturer) {
    final latest = (_messages[lecturer] ?? const <ChatMessage>[])
        .where((message) => message.from == 'lecturer')
        .fold<int>(0, (current, message) => message.id > current ? message.id : current);
    if (latest <= (_lastRead[lecturer] ?? 0)) return;
    setState(() => _lastRead[lecturer] = latest);
    _saveRead();
  }

  void _sendMessage() {
    final text = _chatController.text.trim();
    if (text.isEmpty) return;
    final lecturer = _lecturers[_selectedChat].name;
    final thread = [...?_messages[lecturer]];
    thread.add(ChatMessage(
      id: DateTime.now().millisecondsSinceEpoch,
      from: 'me',
      text: text,
      time: tr('now'),
    ));
    setState(() {
      _messages[lecturer] = thread;
      _chatController.clear();
    });
    _saveMessages();
  }

  void _toggleReminder(Reminder reminder) {
    setState(() {
      _reminders = _reminders
          .map((item) => item.id == reminder.id
              ? Reminder(
                  id: item.id,
                  title: item.title,
                  category: item.category,
                  date: item.date,
                  time: item.time,
                  completed: !item.completed,
                )
              : item)
          .toList();
    });
    _saveReminders();
  }

  void _deleteReminder(Reminder reminder) {
    setState(() =>
        _reminders.removeWhere((item) => item.id == reminder.id));
    _saveReminders();
  }

  void _addReminder(String title, String category, String date, String time) {
    final when = _parseDateTime(date, time);
    if (title.trim().isEmpty || when == null || !when.isAfter(DateTime.now())) {
      _showMessage(tr('invalidReminder'));
      return;
    }
    setState(() {
      _reminders = [
        ..._reminders,
        Reminder(
          id: DateTime.now().microsecondsSinceEpoch.toString(),
          title: title.trim(),
          category: category,
          date: date,
          time: time,
        ),
      ];
    });
    _saveReminders();
  }

  void _addBooking(String lecturer, String date, String time) {
    final when = _parseDateTime(date, time);
    if (when == null || !when.isAfter(DateTime.now())) {
      _showMessage(tr('invalidBooking'));
      return;
    }
    setState(() {
      _bookings = [
        ..._bookings,
        Booking(
          id: DateTime.now().microsecondsSinceEpoch.toString(),
          lecturer: lecturer,
          date: date,
          time: time,
        ),
      ];
    });
    _saveBookings();
    _showMessage(tr('bookingAdded'));
  }

  void _cancelBooking(Booking booking) {
    setState(() =>
        _bookings.removeWhere((item) => item.id == booking.id));
    _saveBookings();
  }

  void _openBookingDialog() {
    final dateController =
        TextEditingController(text: _dateKey(DateTime.now().add(const Duration(days: 2))));
    final timeController = TextEditingController(text: '10:00');
    var lecturer = _lecturers.first.name;
    showDialog<void>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (dialogContext, setDialogState) => AlertDialog(
          title: Text(tr('consultation')),
          content: SizedBox(
            width: 440,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(tr('consultationDemo'),
                      style: const TextStyle(color: _muted)),
                  if (_bookings.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text(tr('activeSchedule'),
                        style: const TextStyle(fontWeight: FontWeight.bold)),
                    for (final booking in [..._bookings])
                      ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text(booking.lecturer),
                        subtitle: Text('${booking.date} · ${booking.time}'),
                        trailing: IconButton(
                          tooltip: tr('cancel'),
                          onPressed: () {
                            _cancelBooking(booking);
                            setDialogState(() {});
                          },
                          icon: const Icon(Icons.close, color: Colors.red),
                        ),
                      ),
                  ],
                  const SizedBox(height: 12),
                  Text(tr('chooseLecturer')),
                  DropdownButtonFormField<String>(
                    initialValue: lecturer,
                    items: [
                      for (final item in _lecturers)
                        DropdownMenuItem(
                          value: item.name,
                          child: Text('${item.name} · ${item.course}'),
                        ),
                    ],
                    onChanged: (value) {
                      if (value != null) setDialogState(() => lecturer = value);
                    },
                  ),
                  const SizedBox(height: 12),
                  Text(tr('dateTime')),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: dateController,
                          decoration: const InputDecoration(
                            labelText: 'YYYY-MM-DD',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: TextField(
                          controller: timeController,
                          decoration: const InputDecoration(
                            labelText: 'HH:MM',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(tr('quickTimes')),
                  Wrap(
                    spacing: 8,
                    children: [
                      for (final time in ['09:00', '10:00', '13:00', '15:30'])
                        ActionChip(
                          label: Text(time),
                          onPressed: () => setDialogState(
                              () => timeController.text = time),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(tr('close')),
            ),
            FilledButton(
              onPressed: () {
                final before = _bookings.length;
                _addBooking(
                    lecturer, dateController.text.trim(), timeController.text.trim());
                if (_bookings.length > before) Navigator.pop(dialogContext);
              },
              child: Text(tr('addSchedule')),
            ),
          ],
        ),
      ),
    ).whenComplete(() {
      dateController.dispose();
      timeController.dispose();
    });
  }

  void _openReminderDialog() {
    final titleController = TextEditingController();
    final dateController =
        TextEditingController(text: _dateKey(DateTime.now().add(const Duration(days: 1))));
    final timeController = TextEditingController(text: '09:00');
    var category = _reminderCategory;
    showDialog<void>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (dialogContext, setDialogState) => AlertDialog(
          title: Text(tr('addReminder')),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  TextField(
                    controller: titleController,
                    decoration: InputDecoration(
                      labelText: tr('reminderTitle'),
                      border: const OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: category,
                    decoration: InputDecoration(
                      labelText: tr('category'),
                      border: const OutlineInputBorder(),
                    ),
                    items: [
                      for (final value in [
                        'Tugas',
                        'Pembayaran',
                        'KRS',
                        'Konsultasi'
                      ])
                        DropdownMenuItem(
                            value: value, child: Text(_categoryLabel(value))),
                    ],
                    onChanged: (value) {
                      if (value != null) setDialogState(() => category = value);
                    },
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: dateController,
                          decoration: const InputDecoration(
                            labelText: 'YYYY-MM-DD',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: TextField(
                          controller: timeController,
                          decoration: const InputDecoration(
                            labelText: 'HH:MM',
                            border: OutlineInputBorder(),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.pop(dialogContext),
                child: Text(tr('cancel'))),
            FilledButton(
              onPressed: () {
                final before = _reminders.length;
                _addReminder(titleController.text, category,
                    dateController.text.trim(), timeController.text.trim());
                if (_reminders.length > before) {
                  _reminderCategory = category;
                  Navigator.pop(dialogContext);
                }
              },
              child: Text(tr('save')),
            ),
          ],
        ),
      ),
    ).whenComplete(() {
      titleController.dispose();
      dateController.dispose();
      timeController.dispose();
    });
  }

  void _showProfile() {
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Row(
          children: [
            const CircleAvatar(
                backgroundColor: _navy,
                child: Text('JH', style: TextStyle(color: Colors.white))),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Jefri Handika'),
                  Text(tr('student'),
                      style: const TextStyle(fontSize: 13, color: _muted)),
                ],
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            _infoRow(tr('studentId'), _studentController.text.trim()),
            _infoRow(tr('studyProgram'), 'Teknik Informatika'),
            _infoRow(tr('semester'), '5'),
            _infoRow(tr('email'), 'jefri@uib.ac.id'),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(tr('close'))),
          FilledButton(
            onPressed: () {
              Navigator.pop(dialogContext);
              setState(() {
                _loggedIn = false;
                _tab = 0;
                _passwordController.clear();
              });
            },
            child: Text(tr('logout')),
          ),
        ],
      ),
    );
  }

  Widget _infoRow(String label, String value) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Row(
          children: [
            Expanded(child: Text(label, style: const TextStyle(color: _muted))),
            const SizedBox(width: 8),
            Flexible(
                child: Text(value,
                    textAlign: TextAlign.end,
                    style: const TextStyle(fontWeight: FontWeight.w700))),
          ],
        ),
      );

  void _showSettings() {
    const languageNames = {
      'id': 'Bahasa Indonesia',
      'en': 'English',
      'zh': '中文',
      'ja': '日本語',
      'ko': '한국어',
    };
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (sheetContext) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(tr('settings'),
                  style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Text(tr('language')),
              for (final entry in languageNames.entries)
                RadioListTile<String>(
                  value: entry.key,
                  groupValue: _language,
                  title: Text(entry.value),
                  onChanged: (value) {
                    if (value == null) return;
                    setState(() => _language = value);
                    Navigator.pop(sheetContext);
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _openUrl(String value) async {
    final uri = Uri.parse(value);
    try {
      if (!await launchUrl(uri, mode: LaunchMode.externalApplication)) {
        throw StateError('No application handled $uri');
      }
    } catch (error, stackTrace) {
      debugPrint('Failed to open external URL $uri: $error\n$stackTrace');
      if (mounted) _showMessage(tr('externalError'));
    }
  }

  void _showLecturerProfile() {
    final lecturer = _lecturers[_selectedChat];
    final bookings =
        _bookings.where((item) => item.lecturer == lecturer.name).toList();
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(lecturer.name),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _infoRow(tr('course'), lecturer.course),
            _infoRow(tr('room'), 'Gedung B · 302'),
            if (bookings.isNotEmpty) ...[
              const Divider(),
              Text(tr('consultationHours'),
                  style: const TextStyle(fontWeight: FontWeight.bold)),
              for (final booking in bookings)
                Text('${booking.date}, ${booking.time}'),
            ],
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(tr('close'))),
        ],
      ),
    );
  }

  void _showAgendaDetail(AgendaEntry entry) {
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(entry.title),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Chip(
              label: Text(_categoryLabel(entry.category)),
              backgroundColor: _categoryColor(entry.category).withAlpha(30),
              labelStyle: TextStyle(color: _categoryColor(entry.category)),
            ),
            Text(_formatDate(entry.date)),
            if (entry.detail.isNotEmpty) ...[
              const SizedBox(height: 8),
              _infoRow(tr('information'), entry.detail),
            ],
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(tr('close'))),
        ],
      ),
    );
  }

  void _showAllAgenda() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheetContext) => SafeArea(
        child: DraggableScrollableSheet(
          expand: false,
          initialChildSize: 0.8,
          builder: (context, controller) => ListView(
            controller: controller,
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
            children: [
              Text(tr('seeAll'),
                  style: Theme.of(context).textTheme.titleLarge),
              for (final category
                  in ['Tugas', 'Pembayaran', 'KRS', 'Konsultasi']) ...[
                const SizedBox(height: 16),
                Text(_categoryLabel(category),
                    style: const TextStyle(
                        color: _navy, fontWeight: FontWeight.bold)),
                for (final entry
                    in _agenda.where((item) => item.category == category))
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(entry.title),
                    subtitle: Text('${_formatDate(entry.date)} · ${entry.detail}'),
                    onTap: () {
                      Navigator.pop(sheetContext);
                      _showAgendaDetail(entry);
                    },
                  ),
                if (!_agenda.any((item) => item.category == category))
                  Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Text(tr('noAgenda'),
                        style: const TextStyle(color: _muted)),
                  ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _header(String title, {String? subtitle, List<Widget> actions = const []}) =>
      Padding(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 14),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: const TextStyle(
                          color: _navy,
                          fontSize: 23,
                          fontWeight: FontWeight.w900)),
                  if (subtitle != null) ...[
                    const SizedBox(height: 5),
                    Text(subtitle,
                        style: const TextStyle(color: _muted, fontSize: 12)),
                  ],
                ],
              ),
            ),
            ...actions,
          ],
        ),
      );

  Widget _demoLabel() => Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
        child: Text(tr('demoMode'),
            style: const TextStyle(color: _muted, fontSize: 11)),
      );

  Widget _dashboard() {
    final payment = _payment;
    final now = DateTime.now();
    final greetingKey = now.hour < 11
        ? 'greetingMorning'
        : now.hour < 15
            ? 'greetingAfternoon'
            : now.hour < 18
                ? 'greetingEvening'
                : 'greetingNight';
    final greeting = tr(greetingKey);
    final daysLeft = payment == null
        ? 0
        : DateTime.parse(payment.dueDate)
            .difference(DateUtils.dateOnly(now))
            .inDays;
    final countdown = daysLeft < 0
        ? tr('overdue', {'days': '${-daysLeft}'})
        : daysLeft == 0
            ? tr('dueToday')
            : tr('daysLeft', {'days': '$daysLeft'});
    final visible = _agenda.take(5).toList();
    return ListView(
      padding: const EdgeInsets.only(bottom: 24),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 18, 14, 18),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('$greeting,',
                        style: const TextStyle(color: _muted, fontSize: 13)),
                    const Text('Jefri Handika 👋',
                        style: TextStyle(
                            color: _navy,
                            fontSize: 21,
                            fontWeight: FontWeight.w800)),
                    const SizedBox(height: 4),
                    Text(tr('demoMode'),
                        style: const TextStyle(color: _muted, fontSize: 10)),
                  ],
                ),
              ),
              IconButton(
                  tooltip: tr('settings'),
                  onPressed: _showSettings,
                  icon: const Icon(Icons.settings_outlined)),
              IconButton(
                  tooltip: tr('profile'),
                  onPressed: _showProfile,
                  icon: const CircleAvatar(
                      backgroundColor: _navy,
                      child: Text('JH',
                          style: TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.bold)))),
            ],
          ),
        ),
        if (payment != null)
          _surface(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            color: const Color(0xFFFFF4E8),
            onTap: () => setState(() => _tab = 3),
            child: Row(
              children: [
                const CircleAvatar(
                    backgroundColor: _orange,
                    child: Text('Rp',
                        style: TextStyle(
                            color: Colors.white, fontWeight: FontWeight.bold))),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(tr('paymentDeadline'),
                          style: const TextStyle(fontWeight: FontWeight.bold)),
                      const SizedBox(height: 4),
                      Text(
                        '${_formatDate(payment.dueDate)} · Rp${NumberFormat.decimalPattern(_locale).format(payment.amount)} · ${tr(payment.paid ? 'paid' : 'unpaid')} · $countdown',
                        style: const TextStyle(fontSize: 11, color: _muted),
                      ),
                    ],
                  ),
                ),
                const Icon(Icons.chevron_right),
              ],
            ),
          ),
        _sectionTitle(tr('today')),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Row(
            children: [
              Expanded(
                  child: _summaryCard(
                      Icons.menu_book_outlined,
                      _reminders
                          .where((item) =>
                              !item.completed &&
                              (item.category == 'Tugas' || item.category == 'KRS'))
                          .length
                          .toString(),
                      tr('tasks'),
                      const Color(0xFFEEF5FF),
                      _blue,
                      () => setState(() => _tab = 1))),
              const SizedBox(width: 12),
              Expanded(
                  child: _summaryCard(Icons.chat_bubble_outline, '$_unreadCount',
                      tr('messages'), const Color(0xFFEAF8F3), _green, _openChat)),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 22, 20, 10),
          child: Row(
            children: [
              Expanded(
                  child: Text(tr('agenda'),
                      style: const TextStyle(
                          color: _navy,
                          fontSize: 17,
                          fontWeight: FontWeight.w800))),
              TextButton(onPressed: _showAllAgenda, child: Text(tr('seeAll'))),
            ],
          ),
        ),
        if (visible.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: _surface(
              child: Text(tr('noAgenda'), style: const TextStyle(color: _muted)),
            ),
          )
        else
          _surface(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            child: Column(
              children: [
                for (var i = 0; i < visible.length; i++) ...[
                  if (i > 0) const Divider(height: 1, color: _line),
                  _agendaTile(visible[i]),
                ],
              ],
            ),
          ),
        _sectionTitle(tr('quickAccess')),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              _quickAction(Icons.chat_bubble_outline, tr('chat'), _openChat),
              _quickAction(Icons.calendar_month_outlined, tr('consultation'),
                  _openBookingDialog),
              _quickAction(Icons.payments_outlined, tr('payments'),
                  () => setState(() => _tab = 3)),
              _quickAction(Icons.open_in_new, tr('links'),
                  () => setState(() => _tab = 4)),
            ],
          ),
        ),
      ],
    );
  }

  Widget _sectionTitle(String title) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 22, 20, 11),
        child: Text(title,
            style: const TextStyle(
                color: _navy, fontSize: 17, fontWeight: FontWeight.w800)),
      );

  Widget _surface({
    required Widget child,
    EdgeInsetsGeometry padding = const EdgeInsets.all(14),
    EdgeInsetsGeometry? margin,
    Color color = Colors.white,
    VoidCallback? onTap,
  }) {
    final content = Container(
      margin: margin,
      padding: padding,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: _line.withAlpha(160)),
      ),
      child: child,
    );
    return onTap == null
        ? content
        : Material(
            color: Colors.transparent,
            child: InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: onTap,
                child: content),
          );
  }

  Widget _summaryCard(IconData icon, String count, String label, Color bg,
      Color accent, VoidCallback onTap) {
    return InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: onTap,
      child: Container(
        height: 118,
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
            color: bg, borderRadius: BorderRadius.circular(16)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: accent),
            Text(count,
                style: TextStyle(
                    color: accent, fontSize: 27, fontWeight: FontWeight.w900)),
            Text(label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: _muted, fontSize: 11)),
          ],
        ),
      ),
    );
  }

  Widget _quickAction(IconData icon, String label, VoidCallback onTap) =>
      Expanded(
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Column(
              children: [
                CircleAvatar(
                    backgroundColor: Colors.white,
                    foregroundColor: _blue,
                    child: Icon(icon)),
                const SizedBox(height: 6),
                Text(label,
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    style: const TextStyle(fontSize: 10)),
              ],
            ),
          ),
        ),
      );

  Widget _agendaTile(AgendaEntry entry) => ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
        leading: Container(
          width: 44,
          height: 48,
          decoration: BoxDecoration(
            color: _categoryColor(entry.category).withAlpha(25),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(entry.date.substring(8, 10),
                  style: TextStyle(
                      color: _categoryColor(entry.category),
                      fontWeight: FontWeight.w900)),
              Text(entry.date.substring(5, 7),
                  style: TextStyle(
                      color: _categoryColor(entry.category), fontSize: 9)),
            ],
          ),
        ),
        title: Text(entry.title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
        subtitle: Text(entry.detail,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: _muted, fontSize: 10)),
        trailing: const Icon(Icons.chevron_right, color: _muted),
        onTap: () => _showAgendaDetail(entry),
      );

  Widget _remindersScreen() => Column(
        children: [
          _header(tr('reminders'),
              subtitle: tr('demoMode'),
              actions: [
                IconButton(
                    tooltip: tr('calendar'),
                    onPressed: _openCalendar,
                    icon: const Icon(Icons.calendar_month_outlined)),
                IconButton(
                    tooltip: tr('addReminder'),
                    onPressed: _openReminderDialog,
                    icon: const Icon(Icons.add_circle, color: _blue)),
              ]),
          Expanded(
            child: _reminders.isEmpty
                ? Center(child: Text(tr('noReminders')))
                : ListView(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
                    children: [
                      for (final reminder in [..._reminders]
                        ..sort((a, b) => '${a.date} ${a.time}'
                            .compareTo('${b.date} ${b.time}')))
                        _surface(
                          margin: const EdgeInsets.only(bottom: 9),
                          padding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 4),
                          child: Row(
                            children: [
                              Checkbox(
                                value: reminder.completed,
                                onChanged: (_) => _toggleReminder(reminder),
                              ),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Chip(
                                      label: Text(_categoryLabel(reminder.category)),
                                      visualDensity: VisualDensity.compact,
                                      labelStyle: TextStyle(
                                          fontSize: 10,
                                          color: _categoryColor(reminder.category)),
                                      backgroundColor:
                                          _categoryColor(reminder.category)
                                              .withAlpha(25),
                                      side: BorderSide.none,
                                    ),
                                    Text(reminder.title,
                                        style: TextStyle(
                                          fontWeight: FontWeight.w700,
                                          decoration: reminder.completed
                                              ? TextDecoration.lineThrough
                                              : null,
                                        )),
                                    Text('${reminder.date} · ${reminder.time}',
                                        style: const TextStyle(
                                            color: _muted, fontSize: 11)),
                                  ],
                                ),
                              ),
                              IconButton(
                                tooltip: tr('delete'),
                                onPressed: () => _deleteReminder(reminder),
                                icon: const Icon(Icons.delete_outline,
                                    color: Colors.red),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
          ),
        ],
      );

  void _openCalendar() {
    setState(() {
      _calendarMonth = DateTime(DateTime.now().year, DateTime.now().month);
      _calendarDate = DateUtils.dateOnly(DateTime.now());
      _tab = 5;
    });
  }

  void _changeCalendarMonth(int offset) {
    final month = DateTime(_calendarMonth.year, _calendarMonth.month + offset);
    final lastDay = DateUtils.getDaysInMonth(month.year, month.month);
    final day = _calendarDate.day < lastDay ? _calendarDate.day : lastDay;
    setState(() {
      _calendarMonth = month;
      _calendarDate = DateTime(month.year, month.month, day);
    });
  }

  Widget _calendarScreen() {
    final firstWeekday = DateTime(_calendarMonth.year, _calendarMonth.month, 1)
            .weekday %
        7;
    final days = DateUtils.getDaysInMonth(
        _calendarMonth.year, _calendarMonth.month);
    final cells = <int?>[
      ...List<int?>.filled(firstWeekday, null),
      ...List<int>.generate(days, (index) => index + 1),
    ];
    while (cells.length % 7 != 0) {
      cells.add(null);
    }
    final selectedKey = _dateKey(_calendarDate);
    final todayKey = _dateKey(DateTime.now());
    final events =
        _calendarEvents.where((event) => event.date == selectedKey).toList();
    final weekdays = [
      for (var i = 0; i < 7; i++)
        DateFormat.E(_locale).format(DateTime(2024, 1, 1 + i)),
    ];
    return Column(
      children: [
        _header(tr('calendar'),
            actions: [
              IconButton(
                  tooltip: tr('reminders'),
                  onPressed: () => setState(() => _tab = 1),
                  icon: const Icon(Icons.arrow_back)),
            ]),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
            children: [
              _surface(
                child: Column(
                  children: [
                    Row(
                      children: [
                        IconButton(
                            onPressed: () => _changeCalendarMonth(-1),
                            icon: const Icon(Icons.chevron_left)),
                        Expanded(
                            child: Text(
                          DateFormat.yMMMM(_locale).format(_calendarMonth),
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                              fontWeight: FontWeight.w800, color: _navy),
                        )),
                        IconButton(
                            onPressed: () => _changeCalendarMonth(1),
                            icon: const Icon(Icons.chevron_right)),
                      ],
                    ),
                    GridView.count(
                      crossAxisCount: 7,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      children: [
                        for (final weekday in weekdays)
                          Center(
                              child: Text(weekday,
                                  style: const TextStyle(
                                      color: _muted, fontSize: 11))),
                        for (final day in cells)
                          if (day == null)
                            const SizedBox.shrink()
                          else
                            _calendarDay(day, selectedKey, todayKey),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              Text(DateFormat.yMMMMEEEEd(_locale).format(_calendarDate),
                  style: const TextStyle(
                      color: _navy, fontWeight: FontWeight.w800)),
              const SizedBox(height: 8),
              if (events.isEmpty)
                _surface(
                    child: Text(tr('noEvents'),
                        style: const TextStyle(color: _muted)))
              else
                for (final event in events)
                  _surface(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      children: [
                        Container(
                            width: 4,
                            height: 54,
                            decoration: BoxDecoration(
                                color: _categoryColor(event.category),
                                borderRadius: BorderRadius.circular(3))),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(event.time,
                                  style: const TextStyle(
                                      color: _blue, fontSize: 11)),
                              Text(event.title,
                                  style: TextStyle(
                                      fontWeight: FontWeight.w700,
                                      decoration: event.completed
                                          ? TextDecoration.lineThrough
                                          : null)),
                              Text(_categoryLabel(event.category),
                                  style: const TextStyle(
                                      color: _muted, fontSize: 10)),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _calendarDay(int day, String selectedKey, String todayKey) {
    final date = DateTime(_calendarMonth.year, _calendarMonth.month, day);
    final key = _dateKey(date);
    final selected = key == selectedKey;
    final today = key == todayKey;
    final marked =
        _calendarEvents.any((event) => event.date == key);
    return InkWell(
      borderRadius: BorderRadius.circular(24),
      onTap: () => setState(() => _calendarDate = date),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          CircleAvatar(
            radius: 16,
            backgroundColor: selected ? _blue : Colors.transparent,
            child: Text('$day',
                style: TextStyle(
                    color: selected ? Colors.white : (today ? _blue : _ink),
                    fontSize: 12,
                    fontWeight: today || selected
                        ? FontWeight.bold
                        : FontWeight.normal)),
          ),
          const SizedBox(height: 2),
          Container(
              width: 4,
              height: 4,
              decoration: BoxDecoration(
                  color: marked ? _green : Colors.transparent,
                  shape: BoxShape.circle)),
        ],
      ),
    );
  }

  Widget _chatScreen() {
    final lecturer = _lecturers[_selectedChat];
    final thread = _messages[lecturer.name] ?? const <ChatMessage>[];
    return Column(
      children: [
        _header(tr('chatTitle'), subtitle: tr('chatLocal')),
        SizedBox(
          height: 78,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            children: [
              for (var index = 0; index < _lecturers.length; index++)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: _selectedChat == index,
                    label: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(_lecturers[index].name,
                            style:
                                const TextStyle(fontWeight: FontWeight.bold)),
                        Text(_lecturers[index].course,
                            style: const TextStyle(fontSize: 10)),
                      ],
                    ),
                    onSelected: (_) => _selectChat(index),
                  ),
                ),
            ],
          ),
        ),
        ListTile(
          tileColor: Colors.white,
          leading: CircleAvatar(
              backgroundColor: _blue,
              child: Text(lecturer.name[0],
                  style: const TextStyle(color: Colors.white))),
          title: Text(lecturer.name),
          subtitle: Text('${tr('active')} · ${tr('tapProfile')}',
              style: const TextStyle(color: _green, fontSize: 11)),
          onTap: _showLecturerProfile,
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              for (final message in thread)
                Align(
                  alignment: message.from == 'me'
                      ? Alignment.centerRight
                      : Alignment.centerLeft,
                  child: Container(
                    constraints: const BoxConstraints(maxWidth: 310),
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color:
                          message.from == 'me' ? _blue : Colors.white,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(message.text,
                            style: TextStyle(
                                color: message.from == 'me'
                                    ? Colors.white
                                    : _ink)),
                        const SizedBox(height: 4),
                        Text(message.time,
                            style: TextStyle(
                                color: message.from == 'me'
                                    ? Colors.white70
                                    : _muted,
                                fontSize: 9)),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        SafeArea(
          top: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _chatController,
                    textInputAction: TextInputAction.send,
                    onSubmitted: (_) => _sendMessage(),
                    decoration: InputDecoration(
                      hintText: tr('chatPlaceholder'),
                      filled: true,
                      fillColor: Colors.white,
                      border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(24),
                          borderSide: BorderSide.none),
                      contentPadding:
                          const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: _sendMessage,
                  icon: const Icon(Icons.send),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _paymentScreen() {
    final payment = _payment;
    if (payment == null) return const Center(child: CircularProgressIndicator());
    final days = DateTime.parse(payment.dueDate)
        .difference(DateUtils.dateOnly(DateTime.now()))
        .inDays;
    final countdown = days < 0
        ? tr('overdue', {'days': '${-days}'})
        : days == 0
            ? tr('dueToday')
            : tr('daysLeft', {'days': '$days'});
    return ListView(
      padding: const EdgeInsets.only(bottom: 24),
      children: [
        _header(tr('payments'), subtitle: tr('paymentStatus')),
        _demoLabel(),
        _surface(
          margin: const EdgeInsets.symmetric(horizontal: 20),
          color: payment.paid
              ? const Color(0xFFEAF8F3)
              : const Color(0xFFFFF0F0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(tr('paymentSemester'),
                  style: const TextStyle(color: _muted)),
              Text(tr(payment.paid ? 'paid' : 'unpaid'),
                  style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w900,
                      color: payment.paid ? _green : Colors.red)),
              const SizedBox(height: 14),
              Text('Rp${NumberFormat.decimalPattern(_locale).format(payment.amount)}',
                  style: const TextStyle(
                      color: _navy,
                      fontSize: 27,
                      fontWeight: FontWeight.w900)),
              Text(
                payment.paid
                    ? '${tr('paid')}${payment.paidDate == null ? '' : ' · ${payment.paidDate}'}'
                    : '${_formatDate(payment.dueDate)} · $countdown',
                  style: const TextStyle(color: _muted, fontSize: 11)),
            ],
          ),
        ),
        _sectionTitle(tr('billDetails')),
        _surface(
          margin: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(
            children: [
              _infoRow(tr('feeAmount'),
                  'Rp${NumberFormat.decimalPattern(_locale).format(payment.amount)}'),
              const Divider(color: _line),
              _infoRow(tr('dueDate'), _formatDate(payment.dueDate)),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton.icon(
                  onPressed: _editPayment,
                  icon: const Icon(Icons.edit_outlined),
                  label: Text(tr('editFee')),
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
          child: FilledButton(
            onPressed: () {
              final paid = !payment.paid;
              setState(() {
                _payment = PaymentRecord(
                  amount: payment.amount,
                  dueDate: payment.dueDate,
                  paid: paid,
                  paidDate: paid
                      ? DateFormat.yMMMd(_locale).format(DateTime.now())
                      : null,
                );
              });
              _savePayment();
            },
            child: Text(tr(payment.paid ? 'cancelPayment' : 'recordPayment')),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
          child: OutlinedButton(
            onPressed: () => _openUrl(_portalLinks.first.url),
            child: Text(tr('openPortal')),
          ),
        ),
      ],
    );
  }

  void _editPayment() {
    final payment = _payment;
    if (payment == null) return;
    final amount = TextEditingController(text: '${payment.amount}');
    final date = TextEditingController(text: payment.dueDate);
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(tr('editFee')),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: amount,
              keyboardType: TextInputType.number,
              decoration: InputDecoration(
                  labelText: tr('feeAmount'),
                  border: const OutlineInputBorder()),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: date,
              decoration: InputDecoration(
                  labelText: 'YYYY-MM-DD',
                  helperText: tr('dueDate'),
                  border: const OutlineInputBorder()),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(tr('cancel'))),
          FilledButton(
            onPressed: () {
              final value = int.tryParse(amount.text.replaceAll(',', ''));
              final parsedDate = _parseDateTime(date.text.trim(), '12:00');
              if (value == null || value <= 0 || parsedDate == null) {
                _showMessage(tr('invalidFee'));
                return;
              }
              setState(() {
                _payment = PaymentRecord(
                    amount: value,
                    dueDate: date.text.trim(),
                    paid: payment.paid,
                    paidDate: payment.paidDate);
              });
              _savePayment();
              Navigator.pop(dialogContext);
            },
            child: Text(tr('saveFee')),
          ),
        ],
      ),
    ).whenComplete(() {
      amount.dispose();
      date.dispose();
    });
  }

  Widget _linksScreen() => ListView(
        children: [
          _header(tr('links'), subtitle: tr('linksSubtitle')),
          _demoLabel(),
          for (final link in _portalLinks)
            _surface(
              margin: const EdgeInsets.fromLTRB(16, 0, 16, 10),
              onTap: () => _openUrl(link.url),
              child: Row(
                children: [
                  CircleAvatar(
                      backgroundColor: _blue.withAlpha(25),
                      child: const Icon(Icons.open_in_new, color: _blue)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(link.title,
                            style:
                                const TextStyle(fontWeight: FontWeight.w800)),
                        Text(link.subtitle,
                            style: const TextStyle(
                                color: _muted, fontSize: 11)),
                      ],
                    ),
                  ),
                  const Icon(Icons.arrow_outward, color: _blue),
                ],
              ),
            ),
        ],
      );

  Widget _body() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    return switch (_tab) {
      0 => _dashboard(),
      1 => _remindersScreen(),
      2 => _chatScreen(),
      3 => _paymentScreen(),
      4 => _linksScreen(),
      _ => _calendarScreen(),
    };
  }

  @override
  Widget build(BuildContext context) {
    if (!_loggedIn) {
      return Scaffold(
        backgroundColor: _navy,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(22),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Card(
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24)),
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const CircleAvatar(
                          radius: 32,
                          backgroundColor: _navy,
                          child: Text('UIB',
                              style: TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.w900)),
                        ),
                        const SizedBox(height: 16),
                        Text('UIB-One',
                            textAlign: TextAlign.center,
                            style: Theme.of(context)
                                .textTheme
                                .headlineSmall
                                ?.copyWith(
                                    color: _navy,
                                    fontWeight: FontWeight.w900)),
                        Text(tr('login'),
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: _muted)),
                        const SizedBox(height: 22),
                        TextField(
                          controller: _studentController,
                          keyboardType: TextInputType.number,
                          decoration: InputDecoration(
                              labelText: tr('studentId'),
                              border: const OutlineInputBorder()),
                          onSubmitted: (_) => FocusScope.of(context).nextFocus(),
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _passwordController,
                          obscureText: true,
                          textInputAction: TextInputAction.go,
                          decoration: InputDecoration(
                              labelText: tr('password'),
                              border: const OutlineInputBorder()),
                          onSubmitted: (_) => _login(),
                        ),
                        const SizedBox(height: 18),
                        FilledButton(
                            onPressed: _login, child: Text(tr('signIn'))),
                        const SizedBox(height: 12),
                        Text(tr('demoHint'),
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                                color: _muted, fontSize: 11)),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      body: SafeArea(child: _body()),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab == 5 ? 1 : _tab,
        onDestinationSelected: (index) {
          if (index == 2) {
            _openChat();
          } else {
            setState(() => _tab = index);
          }
        },
        destinations: [
          NavigationDestination(
              icon: const Icon(Icons.home_outlined), label: tr('home')),
          NavigationDestination(
              icon: const Icon(Icons.notifications_none),
              label: tr('reminders')),
          NavigationDestination(
              icon: const Icon(Icons.chat_bubble_outline), label: tr('chat')),
          NavigationDestination(
              icon: const Icon(Icons.payments_outlined),
              label: tr('payments')),
          NavigationDestination(
              icon: const Icon(Icons.link_outlined), label: tr('links')),
        ],
      ),
    );
  }
}
