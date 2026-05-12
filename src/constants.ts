import { Conflict, Notification } from './types';

export const MOCK_CONFLICTS: Conflict[] = [
  {
    id: '1',
    title: 'Оқу жоспарын бөлу кезіндегі келіспеушілік',
    category: 'Pedagogue-Pedagogue',
    priority: 'Medium',
    status: 'In Review',
    isAnonymous: false,
    reporterId: 'teacher_kz',
    description: 'Жоғары сыныптардағы сағаттардың бөлінуіне байланысты әріптестер арасындағы түсініспеушілік.',
    createdAt: '2024-05-10T10:00:00Z',
    riskLevel: 45,
    aiAnalysis: {
      sentiment: 'Neutral',
      toxicity: 15,
      severity: 'Moderate',
      recommendations: [
        'Әдістемелік бірлестік отырысын өткізу',
        'Сағаттарды бөлу критерийлерін қайта қарау'
      ]
    }
  },
  {
    id: '2',
    title: 'Кәсіби этиканың бұзылуы (анонимді)',
    category: 'Professional Ethics',
    priority: 'High',
    status: 'Pending',
    isAnonymous: true,
    reporterId: 'anon_teacher',
    description: 'Үзіліс кезінде оқушылар көзінше әріптестің ар-намысына тиетін сөздер айту.',
    createdAt: '2024-05-11T09:15:00Z',
    riskLevel: 80,
    aiAnalysis: {
      sentiment: 'Hostile',
      toxicity: 40,
      severity: 'Severe',
      recommendations: [
        'Этика жөніндегі комиссияны шақыру',
        'Жеке психологиялық кеңес беру'
      ]
    }
  }
];

export const PROJECT_HISTORY = [
  {
    month: '1-ші ай',
    phase: 'Зерттеу және Жобалау',
    details: 'Мектеп психологтары мен педагогтармен сұхбат жүргізілді. Кикілжіңдердің негізгі себептері анықталып, Томас-Килманн моделі негізге алынды. Платформаның архитектурасы мен дизайны (UI/UX) жасалды.',
    status: 'Аяқталды'
  },
  {
    month: '1.5 ай',
    phase: 'Әзірлеу және Интеграция',
    details: 'React және Tailwind CSS негізінде фронтенд бөлімі жиналды. AI аналитикасы (Google Gemini API) қосылды. Анонимді өтініш беру және чат жүйесі іске қосылды.',
    status: 'Аяқталды'
  },
  {
    month: '2-ші ай',
    phase: 'Тестілеу және Түзету',
    details: 'Білім беру мекемелерінде пилоттық тестілеу өтті. Пайдаланушылардың кері байланысы негізінде интерфейс оңтайландырылып, қателер түзетілді. Платформа толық қолданысқа дайын.',
    status: 'Аяқталды'
  }
];

export const CONFLICT_SCENARIOS = [
  {
    id: 1,
    title: 'Сабақ кестесіне байланысты келіспеушілік',
    description: 'Екі мұғалім бір уақытта бір кабинетті немесе ресурсты пайдаланғысы келеді.',
    solution: 'Ымыра стратегиясын қолданыңыз: уақытты тең бөліңіз немесе кезекпен пайдаланыңыз.',
    icon: 'Calendar',
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100'
  },
  {
    id: 2,
    title: 'Оқыту әдістемесіне қатысты дау',
    description: 'Тәжірибелі мұғалім жас маманның жаңа әдістерін сынға алады.',
    solution: 'Ынтымақтастық: тәжірибе мен жаңа технологияны біріктіретін ортақ жоба жасаңыз.',
    icon: 'GraduationCap',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  },
  {
    id: 3,
    title: 'Ата-аналармен түсініспеушілік',
    description: 'Ата-ана баласының бағасына наразылық білдіріп, мұғаліммен дауласады.',
    solution: 'Бейімделу немесе Медиация: эмоцияны басып, психологты тарта отырып конструктивті сөйлесу.',
    icon: 'Users2',
    color: 'bg-amber-50 text-amber-600 border-amber-100'
  }
];

export const STRATEGY_CARDS = [
  {
    id: 1,
    title: 'Қашу (Avoidance)',
    description: 'Кикілжіңнен қашу, оның өздігінен шешілуін күту.',
    bestFor: 'Кішігірім мәселелер немесе эмоцияны басу қажет болғанда.',
    example: 'Мұғалім әріптесінің ұсақ ескертуін елемей, кикілжіңді болдырмау үшін үндемей қалады.',
    color: 'bg-slate-50 text-slate-600 border-slate-200',
    icon: 'ShieldOff'
  },
  {
    id: 2,
    title: 'Бейімделу (Accommodation)',
    description: 'Жеңіске жетуден қарағанда қарым-қатынасты бірінші орынға қою.',
    bestFor: 'Қарым-қатынас мәселенің өзінен маңыздырақ болғанда.',
    example: 'Жас маман өзінің дұрыстығын білсе де, тәжірибелі әріптесінің пікіріне сыйластықпен келіседі.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: 'Heart'
  },
  {
    id: 3,
    title: 'Бәсекелестік (Competition)',
    description: 'Өз позицияңызды басқалар келіспесе де қатаң қорғау.',
    bestFor: 'Шұғыл жағдайларда немесе маңызды принциптерді қорғағанда.',
    example: 'Мұғалім оқушы қауіпсіздігіне байланысты ереженің сақталуын қатаң талап етеді.',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: 'Zap'
  },
  {
    id: 4,
    title: 'Ымыра (Compromise)',
    description: 'Екі жақ та ортақ шешімге келу үшін бір нәрседен бас тартады.',
    bestFor: 'Екі жақ та бірдеңе алғысы келетін жылдам шешімдер үшін.',
    example: 'Екі мұғалім кабинетті пайдалану уақытын өз араларында тең бөліп алады.',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: 'Scale'
  },
  {
    id: 5,
    title: 'Ынтымақтастық (Collaboration)',
    description: 'Екі жаққа да тиімді шешімді бірлесіп табу.',
    bestFor: 'Маңызды, ұзақ мерзімді шешімдер қажет болғанда.',
    example: 'Әріптестер жаңа оқу бағдарламасын бірлесіп жасап, екеуінің де идеяларын біріктіреді.',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: 'Users'
  }
];

export const PDF_INSIGHTS = [
  {
    id: 1,
    title: 'Педагогтар арасындағы ынтымақтастық',
    content: 'Мұғалімдер арасындағы сау қарым-қатынас — мектептегі білім сапасының кепілі. Бір-біріне қолдау көрсету эмоционалды жанудың алдын алады.',
    icon: 'Users2',
    color: 'bg-indigo-50 text-indigo-600'
  },
  {
    id: 2,
    title: 'Кикілжіңді сындарлы шешу',
    content: 'Мәселені адамнан бөліп қарастырыңыз. Әріптесіңіздің жеке басына емес, туындаған жағдайдың өзіне назар аударыңыз.',
    icon: 'HeartHandshake',
    color: 'bg-emerald-50 text-emerald-600'
  },
  {
    id: 3,
    title: 'Ұжымдағы эмоционалды климат',
    content: 'Мектеп әкімшілігі әр мұғалімнің пікірі құнды болатын орта қалыптастыруы тиіс. Бұл жасырын кикілжіңдерді азайтуға көмектеседі.',
    icon: 'Sun',
    color: 'bg-amber-50 text-amber-600'
  }
];
