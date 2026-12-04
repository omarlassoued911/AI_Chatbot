export type TranslationStatus = "reviewed" | "curated";

export interface EntryCopy {
  summary: string;
  historicalContext: string;
  whyItMatters: string;
  impact: string;
  /** A gloss for a descriptive title. Paper titles and proper names stay unchanged when omitted. */
  title?: string;
  status: TranslationStatus;
}

const reviewed = "reviewed" as const;
const curated = "curated" as const;

export const entryTranslations: Record<string, { fr: EntryCopy; ar: EntryCopy; mey: EntryCopy }> = {
  eniac: {
    fr: {
      status: reviewed,
      summary:
        "ENIAC était un grand système de calcul électronique construit à la Moore School de l’Université de Pennsylvanie pour le travail de balistique de l’armée américaine. J. Presper Eckert et John Mauchly ont dirigé la conception. Il a été présenté au public en février 1946. Six mathématiciennes l’ont programmé.",
      historicalContext:
        "Le travail a commencé en 1943, pendant la Seconde Guerre mondiale, parce que le calcul des tables de tir était plus lent que ce dont l’armée avait besoin. ENIAC utilisait environ 18 000 tubes à vide et se programmait avec des interrupteurs et des câbles branchés, et non avec un programme enregistré.",
      whyItMatters:
        "Il a montré qu’une grande machine électronique pouvait faire du calcul numérique bien plus vite que les calculatrices électromécaniques alors en usage. C’était un projet collectif, pas l’invention d’une seule personne, et ce n’était pas la seule machine à calculer de son époque.",
      impact:
        "ENIAC est devenu un repère pour les ordinateurs électroniques suivants. Le travail des programmeuses a été facile à omettre des premiers récits publics ; l’Université de Pennsylvanie nomme aujourd’hui les six femmes qui l’ont programmé.",
    },
    ar: {
      status: reviewed,
      summary:
        "كان ENIAC نظام حوسبة إلكترونيًا كبيرًا بُني في مدرسة Moore بجامعة بنسلفانيا لأعمال المقذوفات في الجيش الأمريكي. قاد التصميم J. Presper Eckert وJohn Mauchly. كُشف للجمهور في فبراير 1946. وبرمجه ست عالمات رياضيات.",
      historicalContext:
        "بدأ العمل في 1943، أثناء الحرب العالمية الثانية، لأن حساب جداول الرمي كان أبطأ مما يحتاج إليه الجيش. استخدم ENIAC نحو 18000 أنبوب مفرغ، وكان يُبرمج بالمفاتيح والكابلات الموصولة، لا ببرنامج مخزن.",
      whyItMatters:
        "أظهر أن آلة إلكترونية كبيرة تستطيع إنجاز العمل العددي أسرع بكثير من الحاسبات الكهروميكانيكية المستعملة آنذاك. كان مشروع جماعة، لا اختراع شخص واحد، ولم يكن آلة الحوسبة الوحيدة في زمنه.",
      impact:
        "صار ENIAC مرجعًا للحواسيب الإلكترونية اللاحقة. كان من السهل إغفال عمل المبرمجات في الروايات العامة الأولى، وجامعة بنسلفانيا تسمي اليوم النساء الست اللواتي برمجنَه.",
    },
    mey: {
      status: curated,
      summary:
        "ENIAC كان آلة حساب كبيرة صايبوها في مدرسة Moore في جامعة بنسلفانيا، لخدمة حسابات الجيش الأمريكي. J. Presper Eckert وJohn Mauchly هما اللي قادو التصميم. عرضوه للناس في فبراير 1946. وست عالمات رياضيات برمجوه.",
      historicalContext:
        "الخدمة بدات في 1943، في الحرب العالمية الثانية، لأن حساب جداول الرمي كان بطيء على الجيش. ENIAC فيه تقريب 18000 أنبوب، وكانو يبرمجوه بالمفاتيح والكابلات، ما كانش فيه برنامج متخزن.",
      whyItMatters:
        "بين إن آلة إلكترونية كبيرة تقدر تحسب أسرع ياسر من الآلات اللي كانت خدامة في ذاك الوقت. الخدمة كانت لجماعة، ما هيش اختراع واحد، وما كانتش الآلة الوحيدة.",
      impact:
        "ENIAC ولى مرجع للحواسيب اللي جات من بعد. كلام الناس الأول نسى خدمة المبرمجات بسهولة. جامعة بنسلفانيا تو تسمي الست النساء اللي برمجو الآلة.",
    },
  },
  transistor: {
    fr: {
      status: reviewed,
      title: "Transistor à contacts ponctuels",
      summary:
        "En décembre 1947, John Bardeen et Walter Brattain ont montré à Bell Labs un transistor à contacts ponctuels : un dispositif au germanium capable d’amplifier un signal électrique. William Shockley dirigeait le groupe de l’état solide et a bientôt mis au point le transistor à jonction.",
      historicalContext:
        "Bell Labs voulait un remplaçant plus petit et plus fiable des tubes à vide dans le réseau téléphonique. La tentative antérieure de Shockley sur l’effet de champ n’a pas fonctionné comme prévu. Les expériences de décembre de Bardeen et Brattain ont produit une amplification, et Bell Labs a annoncé le dispositif en juin 1948.",
      whyItMatters:
        "Le transistor a rendu possibles l’amplification et la commutation dans un matériau solide. Bardeen, Brattain et Shockley ont ensuite partagé le prix Nobel de physique 1956. Le mérite est partagé, et le dispositif de 1947 n’était pas encore le transistor à jonction robuste.",
      impact:
        "Les transistors ont remplacé beaucoup de tubes à vide et sont devenus une pièce de base des ordinateurs et des équipements de communication plus tardifs. Le Computer History Museum présente le dispositif à contacts ponctuels de 1947 comme le premier amplificateur à semi-conducteur réussi de ce genre.",
    },
    ar: {
      status: reviewed,
      title: "ترانزستور التلامس النقطي",
      summary:
        "في ديسمبر 1947 عرض John Bardeen وWalter Brattain في Bell Labs ترانزستور تلامس نقطي: جهاز من الجرمانيوم يستطيع تضخيم إشارة كهربائية. كان William Shockley يقود مجموعة الحالة الصلبة، وسرعان ما طور ترانزستور الوصلة.",
      historicalContext:
        "أرادت Bell Labs بديلًا أصغر وأكثر وثوقًا للأنابيب المفرغة في شبكة الهاتف. محاولة Shockley السابقة لتأثير المجال لم تعمل كما أريد. تجارب ديسمبر التي أجراها Bardeen وBrattain أنتجت تضخيمًا، وأعلنت Bell Labs الجهاز في يونيو 1948.",
      whyItMatters:
        "جعل الترانزستور التضخيم والتبديل ممكنين داخل مادة صلبة. تقاسم Bardeen وBrattain وShockley لاحقًا جائزة نوبل في الفيزياء لعام 1956. الفضل مشترك، وجهاز 1947 لم يكن بعد ترانزستور الوصلة المتين.",
      impact:
        "حلت الترانزستورات محل كثير من الأنابيب المفرغة وصارت جزءًا أساسيًا من الحواسيب ومعدات الاتصال اللاحقة. يعد Computer History Museum جهاز التلامس النقطي لعام 1947 أول مضخم شبه موصل ناجح من هذا النوع.",
    },
    mey: {
      status: curated,
      title: "ترانزستور النقطة",
      summary:
        "في ديسمبر 1947، John Bardeen وWalter Brattain عرضو في Bell Labs ترانزستور نقطة: قطعة جرمانيوم تكبر الإشارة الكهربائية. William Shockley كان قائد مجموعة الحالة الصلبة، ومن بعد صايب ترانزستور الوصلة.",
      historicalContext:
        "Bell Labs كانت تبي حاجة أصغر وأثبت من الأنابيب في شبكة التلفون. تجربة Shockley الأولى على تأثير المجال ما مشاتش كيما بغا. تجارب ديسمبر تاع Bardeen وBrattain عطات تضخيم، وBell Labs أعلنت الجهاز في يونيو 1948.",
      whyItMatters:
        "الترانزستور خلا التضخيم والتبديل ممكنين في مادة صلبة. Bardeen وBrattain وShockley تقاسمو جائزة نوبل في الفيزياء عام 1956. الفضل مشترك، وجهاز 1947 ما كانش بعد ترانزستور الوصلة القوي.",
      impact:
        "الترانزستورات بدّلو بزاف من الأنابيب، وولات قطعة أساسية في الحواسيب وأجهزة الاتصال. Computer History Museum يشوف جهاز النقطة تاع 1947 أول مضخم شبه موصل ناجح من هاذ النوع.",
    },
  },
  "turing-1950": {
    fr: {
      status: reviewed,
      summary:
        "En 1950, Alan Turing a publié « Computing Machinery and Intelligence » dans la revue Mind. Il y proposait un jeu de l’imitation dans lequel une personne essaie de distinguer une machine d’un humain à partir de réponses écrites.",
      historicalContext:
        "L’article est un argument sur la façon de juger le comportement d’une machine. Ce n’est pas un programme de conversation qui fonctionne, et il n’a pas à lui seul fondé le domaine de recherche plus tard appelé intelligence artificielle.",
      whyItMatters:
        "Le jeu de l’imitation sépare ce que les observateurs voient dans une réponse des affirmations sur une compréhension intérieure. Cette distinction sert encore quand on parle du test de Turing.",
      impact:
        "L’article est devenu une référence courante en philosophie et en informatique. Réussir une comparaison de réponses ne montrerait pas, dans le dispositif même de Turing, ce qui se passe à l’intérieur de la machine.",
    },
    ar: {
      status: reviewed,
      summary:
        "في 1950 نشر Alan Turing مقالة «Computing Machinery and Intelligence» في مجلة Mind. اقترح لعبة محاكاة يحاول فيها شخص أن يميز الآلة من الإنسان من خلال ردود مكتوبة.",
      historicalContext:
        "المقالة حجة حول كيفية الحكم على سلوك الآلة. ليست برنامج محادثة يعمل، ولم تؤسس وحدها مجال البحث الذي سُمي لاحقًا الذكاء الاصطناعي.",
      whyItMatters:
        "تفصل لعبة المحاكاة ما يراه المراقب في الرد عن الادعاءات بفهم داخلي. ما زال هذا التمييز يُستعمل عند الحديث عن اختبار Turing.",
      impact:
        "صارت المقالة مرجعًا معتادًا في الفلسفة والحوسبة. النجاح في مقارنة الردود لا يُظهر، في ترتيب Turing نفسه، ما يحدث داخل الآلة.",
    },
    mey: {
      status: curated,
      summary:
        "في 1950 Alan Turing نشر «Computing Machinery and Intelligence» في مجلة Mind. اقترح لعبة تقليد: الواحد يحاول يفرق بين الآلة والإنسان من الردود المكتوبة.",
      historicalContext:
        "المقالة كلام على كيفاش نحكم على تصرف الآلة. ما هيش برنامج هدرة خدام، وما أسساتش بوحدها المجال اللي تسمى من بعد الذكاء الاصطناعي.",
      whyItMatters:
        "لعبة التقليد تفرق بين اللي نشوفوه في الرد وبين القول إن الآلة فاهمة من الداخل. هاذ الفرق باقي يستعملوه كي يهدرو على اختبار Turing.",
      impact:
        "المقالة ولات مرجع في الفلسفة والحوسبة. إلا نجحنا في مقارنة الردود، هذا ما يبينش، في ترتيب Turing بروحه، اشنو كاين داخل الآلة.",
    },
  },
  "dna-1953": {
    fr: {
      status: reviewed,
      title: "Double hélice de l’ADN",
      summary:
        "Le 25 avril 1953, Nature a publié la structure proposée par James Watson et Francis Crick pour l’ADN : deux brins en hélice tenus par des paires de bases précises. Rosalind Franklin et Maurice Wilkins avaient produit des preuves de diffraction des rayons X qui contraignaient cette structure.",
      historicalContext:
        "Les chimistes savaient déjà que l’ADN contenait des quantités appariées de certaines bases, et plusieurs groupes cherchaient sa forme. Les clichés de diffraction de Franklin faisaient partie des preuves. Le modèle n’était pas une découverte de Watson et Crick seuls.",
      whyItMatters:
        "L’appariement des bases suggérait une façon de copier le matériel génétique. Le National Human Genome Research Institute présente le modèle de 1953 comme un fondement de la génétique moléculaire ultérieure, pas comme le travail d’un seul laboratoire.",
      impact:
        "La structure est devenue une base pour étudier comment les cellules copient l’information génétique. Les usages médicaux sont venus plus tard et ont dépendu de beaucoup d’autres découvertes.",
    },
    ar: {
      status: reviewed,
      title: "الحلزون المزدوج للحمض النووي",
      summary:
        "في 25 أبريل 1953 نشرت Nature البنية التي اقترحها James Watson وFrancis Crick للحمض النووي: شريطان حلزونيان متماسكان بأزواج قواعد محددة. كانت Rosalind Franklin وMaurice Wilkins قد أنتجا أدلة بالأشعة السينية قيدت هذه البنية.",
      historicalContext:
        "كان الكيميائيون يعرفون أصلًا أن الحمض النووي يحوي كميات متزاوجة من قواعد معينة، وكانت جماعات عدة تحاول معرفة شكله. كانت أنماط الحيود عند Franklin جزءًا من الدليل. النموذج لم يكن اكتشاف Watson وCrick وحدهما.",
      whyItMatters:
        "اقترح تزاوج القواعد طريقة لنسخ المادة الوراثية. يعرض National Human Genome Research Institute نموذج 1953 أساسًا لعلم الوراثة الجزيئي اللاحق، لا عمل مختبر واحد.",
      impact:
        "صارت البنية أساسًا لدراسة كيف تنسخ الخلايا المعلومات الوراثية. جاءت الاستعمالات الطبية لاحقًا واعتمدت على اكتشافات أخرى كثيرة.",
    },
    mey: {
      status: curated,
      title: "حلزون الدنا",
      summary:
        "في 25 أبريل 1953، مجلة Nature نشرت الشكل اللي اقترحوه James Watson وFrancis Crick للدنا: خيطين حلزونيين ممسوكين بأزواج قواعد معينة. Rosalind Franklin وMaurice Wilkins كانو صايبو أدلة بالأشعة السينية اللي حددت هاذ الشكل.",
      historicalContext:
        "الكيميائيين كانو عارفين إن الدنا فيه كميات متزاوجة من قواعد معينة، وجماعات كانت تحوس على شكله. صور Franklin كانت جزء من الدليل. النموذج ما كانش اكتشاف Watson وCrick بوحدهم.",
      whyItMatters:
        "تزاوج القواعد عطى فكرة على كيفاش المادة الوراثية تتنسخ. National Human Genome Research Institute يشوف نموذج 1953 أساس لعلم الوراثة الجزيئي اللي جاء من بعد، ما هوش خدمة مختبر واحد.",
      impact:
        "الشكل ولى أساس باش نفهمو كيفاش الخلايا تنسخ المعلومات الوراثية. الاستعمال في الطب جاء من بعد، وكان محتاج اكتشافات أخرى.",
    },
  },
  "dartmouth-1956": {
    fr: {
      status: reviewed,
      title: "Dartmouth Summer Research Project on Artificial Intelligence",
      summary:
        "À l’été 1956, un petit atelier au Dartmouth College s’est réuni sous le nom Dartmouth Summer Research Project on Artificial Intelligence. John McCarthy l’a organisé. La proposition de 1955, avec Marvin Minsky, Nathaniel Rochester et Claude Shannon, employait l’expression artificial intelligence pour cet objectif de recherche.",
      historicalContext:
        "La proposition conjecturait que l’apprentissage et d’autres traits de l’intelligence pourraient être décrits assez précisément pour qu’une machine les simule. L’atelier n’a pas produit une machine qui réalisait cette conjecture, et des recherches sur la logique et le calcul étaient déjà en cours ailleurs.",
      whyItMatters:
        "Dartmouth présente l’atelier comme l’événement qui a donné son nom à cette communauté de recherche. C’est une étape pour le nom du domaine, pas l’invention de machines pensantes par une seule personne.",
      impact:
        "Le nom « artificial intelligence » est resté, et les participants ont ramené des programmes de recherche différents dans leurs laboratoires. Les méthodes plus tardives, dont les règles et l’apprentissage statistique, n’étaient pas fixées en 1956.",
    },
    ar: {
      status: reviewed,
      summary:
        "في صيف 1956 اجتمعت ورشة صغيرة في Dartmouth College تحت اسم Dartmouth Summer Research Project on Artificial Intelligence. نظمها John McCarthy. استعمل اقتراح 1955، مع Marvin Minsky وNathaniel Rochester وClaude Shannon، عبارة artificial intelligence لهذا الهدف البحثي.",
      historicalContext:
        "خمن الاقتراح أن التعلم وسمات أخرى للذكاء يمكن وصفها بدقة تكفي كي تحاكيها آلة. الورشة لم تنتج آلة تنفذ هذا التخمين، وكان البحث في المنطق والحساب جاريًا أصلًا في أماكن أخرى.",
      whyItMatters:
        "تعد Dartmouth الورشة الحدث الذي أعطى هذه الجماعة البحثية اسمها. هي محطة لاسم المجال، لا اختراع آلات مفكرة على يد شخص واحد.",
      impact:
        "بقي اسم «artificial intelligence»، وعاد المشاركون ببرامج بحث مختلفة إلى مختبراتهم. الطرق اللاحقة، ومنها القواعد والتعلم الإحصائي، لم تكن محسومة في 1956.",
    },
    mey: {
      status: curated,
      summary:
        "في صيف 1956، جماعة صغيرة تجمعت في Dartmouth College تحت اسم Dartmouth Summer Research Project on Artificial Intelligence. John McCarthy هو اللي نظمها. اقتراح 1955، مع Marvin Minsky وNathaniel Rochester وClaude Shannon، استعمل عبارة artificial intelligence لهاد الهدف.",
      historicalContext:
        "الاقتراح قال إن التعلم وخواص أخرى من الذكاء يقدرو يتوصفو بدقة حتى آلة تقلدهم. الورشة ما صايباتش آلة دارت هاذ الشي، والبحث في المنطق والحساب كان خدام في بلايص أخرى.",
      whyItMatters:
        "Dartmouth تشوف الورشة هي اللي عطات هاذ الجماعة اسمها. هاذي محطة لاسم المجال، ما هيش اختراع آلات تفكر على يد واحد.",
      impact:
        "الاسم «artificial intelligence» بقا، والمشاركين رجعو ببرامج مختلفة لمختبراتهم. الطرق اللي جات من بعد، منها القواعد والتعلم الإحصائي، ما كانتش محسومة في 1956.",
    },
  },
  eliza: {
    fr: {
      status: reviewed,
      summary:
        "ELIZA était un programme décrit par Joseph Weizenbaum en 1966. Il transformait les phrases d’une personne avec des règles de correspondance de motifs. Un script connu renvoyait ces phrases dans le style d’un thérapeute rogérien. Le programme ne comprenait pas les mots.",
      historicalContext:
        "Weizenbaum a construit ELIZA au MIT pour étudier la conversation entre une personne et une machine. Si un motif correspondait, le programme remplissait une réponse préparée. Si aucun ne correspondait, il pouvait revenir à une invite générique.",
      whyItMatters:
        "Certaines personnes ont lu de la compréhension dans des réponses qui ne faisaient que réarranger leurs propres mots. Weizenbaum a traité cette réaction comme un avertissement : un affichage fondé sur des règles peut facilement être pris pour de la compréhension.",
      impact:
        "ELIZA est devenu un exemple classique de programme de conversation à règles. Ce n’est pas un modèle statistique de langue, et il ne cherchait pas dans une base de connaissances.",
    },
    ar: {
      status: reviewed,
      summary:
        "كان ELIZA برنامجًا وصفه Joseph Weizenbaum في 1966. كان يحوّل جمل الشخص بقواعد مطابقة الأنماط. كان نص معروف يرد تلك الجمل بأسلوب معالج روجري. البرنامج لم يكن يفهم الكلمات.",
      historicalContext:
        "بنى Weizenbaum برنامج ELIZA في MIT لدراسة الحديث بين شخص وآلة. إذا طابق نمط، ملأ البرنامج ردًا معدًا. وإذا لم يطابق شيء، كان يمكنه الرجوع إلى مطالبة عامة.",
      whyItMatters:
        "قرأ بعض الناس فهمًا في ردود لم تفعل سوى إعادة ترتيب كلماتهم. عامل Weizenbaum هذا الرد فعلًا تحذيرًا: عرض قائم على القواعد يمكن أن يُظن فهمًا بسهولة.",
      impact:
        "صار ELIZA مثالًا معتادًا لبرنامج محادثة قائم على القواعد. ليس نموذجًا إحصائيًا للغة، ولم يبحث في قاعدة معرفة.",
    },
    mey: {
      status: curated,
      summary:
        "ELIZA برنامج وصفه Joseph Weizenbaum في 1966. ياخد جمل الواحد ويبدلها بقواعد تطابق. النص المعروف يرد كيما المعالج الروجري. البرنامج ما يفهم الكلمات شي.",
      historicalContext:
        "Weizenbaum صايب ELIZA في MIT باش يدرس الهدرة بين الواحد والآلة. إلا طابق نمط، البرنامج يعمر رد جاهز. وإلا ما طابق حتى شيء، يقدر يرجع لكلام عام.",
      whyItMatters:
        "بعض الناس قراو فهم في ردود ما دارت غير بدّلت كلامهم. Weizenbaum شاف هاذ الرد تحذير: عرض بالقواعد يسهل يتخالط مع الفهم.",
      impact:
        "ELIZA ولى مثال معروف لبرنامج هدرة بالقواعد. ما هوش نموذج إحصائي للغة، وما يفتش في قاعدة معرفة.",
    },
  },
  arpanet: {
    fr: {
      status: reviewed,
      summary:
        "ARPANET était un réseau informatique expérimental financé par l’Advanced Research Projects Agency des États-Unis. Le 29 octobre 1969, un message a été envoyé de l’UCLA au Stanford Research Institute. Les quatre premiers nœuds étaient l’UCLA, SRI, UC Santa Barbara et l’Université de l’Utah.",
      historicalContext:
        "Des institutions différentes menaient des parties différentes du projet. BBN a construit les ordinateurs d’interface qui reliaient les machines hôtes au réseau. Aucune personne seule ne l’a créé, et le réseau de 1969 n’était pas encore l’internet plus tardif.",
      whyItMatters:
        "Il a montré que des ordinateurs de types différents pouvaient échanger des données sur un réseau partagé. La DARPA et le Computer History Museum le décrivent comme un précurseur de l’internet, pas comme l’ensemble de l’internet d’aujourd’hui.",
      impact:
        "Des protocoles plus tardifs et beaucoup d’autres réseaux ont prolongé ce travail. Traiter le 29 octobre 1969 comme l’anniversaire de l’internet moderne laisserait de côté ce travail ultérieur.",
    },
    ar: {
      status: reviewed,
      summary:
        "كانت ARPANET شبكة حواسيب تجريبية مولتها Advanced Research Projects Agency في الولايات المتحدة. في 29 أكتوبر 1969 أُرسلت رسالة من UCLA إلى Stanford Research Institute. العقد الأربع الأولى كانت UCLA وSRI وUC Santa Barbara وجامعة يوتا.",
      historicalContext:
        "أدت مؤسسات مختلفة أجزاء مختلفة من المشروع. بنت BBN حواسيب الوصل التي ربطت الأجهزة المضيفة بالشبكة. لم ينشئها شخص واحد، وشبكة 1969 لم تكن بعد الإنترنت اللاحق.",
      whyItMatters:
        "أظهرت أن أنواعًا مختلفة من الحواسيب تستطيع تبادل البيانات عبر شبكة مشتركة. تصفها DARPA وComputer History Museum بأنها سابقة للإنترنت، لا الإنترنت كله اليوم.",
      impact:
        "مدّت بروتوكولات لاحقة وشبكات كثيرة هذا العمل. اعتبار 29 أكتوبر 1969 عيد ميلاد الإنترنت الحديث يقفز عن ذلك العمل اللاحق.",
    },
    mey: {
      status: curated,
      summary:
        "ARPANET كانت شبكة حواسيب تجريبية، صرفت عليها Advanced Research Projects Agency في أمريكا. في 29 أكتوبر 1969 تصيفطت رسالة من UCLA لـ Stanford Research Institute. الأربع نقط الأولى كانو UCLA وSRI وUC Santa Barbara وجامعة يوتا.",
      historicalContext:
        "مؤسسات مختلفة دارت أجزاء مختلفة من الخدمة. BBN صايبو حواسيب الربط اللي وصلو الآلات بالشبكة. ما صايبهاش واحد بوحدو، وشبكة 1969 ما كانتش بعد الإنترنت اللي جاء.",
      whyItMatters:
        "بينت إن حواسيب مختلفين يقدرو يتبادلو البيانات على شبكة وحدة. DARPA وComputer History Museum يوصفوها سابقة للإنترنت، ما هيش الإنترنت كامل تاع اليوم.",
      impact:
        "بروتوكولات من بعد وشبكات ياسر كملو هاذ الخدمة. إلا حسبنا 29 أكتوبر 1969 عيد ميلاد الإنترنت الحديث، نكونو نسينو الخدمة اللي جات من بعد.",
    },
  },
  shakey: {
    fr: {
      status: reviewed,
      summary:
        "Shakey était un robot mobile développé au centre d’intelligence artificielle de SRI de 1966 à 1972. Il pouvait percevoir des parties d’un environnement simple, planifier un trajet et déplacer des objets simples. SRI le décrit comme le premier robot mobile capable de raisonner sur son entourage.",
      historicalContext:
        "Le projet combinait une caméra et d’autres capteurs avec un logiciel de planification, dont le planificateur STRIPS, exécuté sur un ordinateur séparé. Charles Rosen et Nils Nilsson sont nommés dans le dossier technique de SRI. C’était un système de laboratoire, pas une machine domestique.",
      whyItMatters:
        "Shakey a réuni perception, planification et mouvement dans un seul robot. Cette combinaison a influencé la recherche ultérieure en robotique. Il n’avait pas une compréhension générale du monde hors de ses salles d’essai.",
      impact:
        "SRI attribue au projet des méthodes de planification et de navigation que des recherches plus tardives ont réutilisées. Le robot est aujourd’hui au Computer History Museum.",
    },
    ar: {
      status: reviewed,
      summary:
        "كان Shakey روبوتًا متحركًا طُور في مركز الذكاء الاصطناعي في SRI من 1966 إلى 1972. كان يستطيع إدراك أجزاء من بيئة بسيطة، وتخطيط مسار، وتحريك أشياء بسيطة. تصفه SRI بأنه أول روبوت متحرك قادر على الاستدلال حول محيطه.",
      historicalContext:
        "جمع المشروع كاميرا وحساسات أخرى مع برمجيات تخطيط، ومنها مخطط STRIPS، تعمل على حاسوب منفصل. يُذكر Charles Rosen وNils Nilsson في السجل التقني لـ SRI. كان نظام مختبر، لا آلة منزلية.",
      whyItMatters:
        "جمع Shakey الإدراك والتخطيط والحركة في روبوت واحد. أثر هذا الجمع في بحوث الروبوتات اللاحقة. لم يكن لديه فهم عام للعالم خارج غرف الاختبار.",
      impact:
        "تنسب SRI إلى المشروع طرق تخطيط وملاحة أعادت بحوث لاحقة استعمالها. الروبوت موجود اليوم في Computer History Museum.",
    },
    mey: {
      status: curated,
      summary:
        "Shakey كان روبو يتحرك، صايبوه في مركز الذكاء الاصطناعي تاع SRI من 1966 حتى 1972. يقدر يشوف أجزاء من مكان بسيط، يخطط الطريق، ويحرك حاجات بسيطة. SRI تقول هو أول روبو متحرك يقدر يفكر في اللي حواليه.",
      historicalContext:
        "الخدمة جمعت كاميرا وحساسات مع برنامج تخطيط، منهم مخطط STRIPS، على حاسوب مفصول. Charles Rosen وNils Nilsson مذكورين في السجل التقني تاع SRI. كان نظام مختبر، ما كانش آلة دار.",
      whyItMatters:
        "Shakey جمع الشوف والتخطيط والحركة في روبو واحد. هاذ الجمع أثر في بحوث الروبو اللي جات. ما كانش عنده فهم عام للدنيا برا غرف التجربة.",
      impact:
        "SRI تنسب للخدمة طرق التخطيط والملاحة اللي البحوث من بعد عاودو استعملوها. الروبو تو في Computer History Museum.",
    },
  },
  penicillin: {
    fr: {
      status: reviewed,
      title: "Pénicilline",
      summary:
        "En 1928, Alexander Fleming, au St Mary’s Hospital de Londres, a remarqué qu’une moisissure Penicillium avait tué des bactéries staphylocoques voisines. Il a nommé la substance active pénicilline. Il n’en a pas fait un médicament que l’on pouvait produire pour des patients.",
      historicalContext:
        "Howard Florey, Ernst Boris Chain et des collègues à Oxford ont repris le problème à la fin des années 1930. Avec Norman Heatley et d’autres, ils ont purifié assez de pénicilline pour la tester et, au début des années 1940, ont montré qu’elle pouvait traiter des infections. Le prix Nobel de physiologie ou médecine 1945 a été partagé par Fleming, Chain et Florey.",
      whyItMatters:
        "La pénicilline est devenue le premier antibiotique largement utilisé contre les infections bactériennes. La découverte et le développement médical ont été des étapes différentes, menées par des équipes différentes.",
      impact:
        "La production de guerre, surtout avec des laboratoires et des fabricants des États-Unis, a rendu possibles de plus grandes quantités. L’organisation Nobel attribue conjointement aux trois lauréats la découverte et son effet curatif, pas à Fleming seul.",
    },
    ar: {
      status: reviewed,
      title: "البنسلين",
      summary:
        "في 1928 لاحظ Alexander Fleming، في مستشفى St Mary’s في لندن، أن عفن Penicillium قتل بكتيريا المكورات العنقودية المجاورة. سمى المادة الفعالة penicillin. لم يحوّلها إلى دواء يمكن إنتاجه للمرضى.",
      historicalContext:
        "تناول Howard Florey وErnst Boris Chain وزملاء في أكسفورد المسألة في أواخر ثلاثينيات القرن العشرين. مع Norman Heatley وآخرين، نقوا ما يكفي من البنسلين لاختباره، وفي أوائل أربعينيات القرن أظهروا أنه يستطيع علاج العدوى. تقاسم Fleming وChain وFlorey جائزة نوبل في الفيزيولوجيا أو الطب لعام 1945.",
      whyItMatters:
        "صار البنسلين أول مضاد حيوي يُستعمل على نطاق واسع ضد العدوى البكتيرية. كان الاكتشاف والتطوير الطبي مرحلتين مختلفتين، قام بهما فريقان مختلفان.",
      impact:
        "جعل إنتاج زمن الحرب، خصوصًا مع مختبرات ومصنعين في الولايات المتحدة، الكميات الأكبر ممكنة. تنسب منظمة نوبل إلى الفائزين الثلاثة معًا الاكتشاف وأثره العلاجي، لا إلى Fleming وحده.",
    },
    mey: {
      status: curated,
      title: "البنسلين",
      summary:
        "في 1928، Alexander Fleming في مستشفى St Mary’s في لندن شاف إن عفن Penicillium قتل بكتيريا مجاورة. سمى المادة penicillin. ما حولهاش لدواء يقدر يتصنع للمرضى.",
      historicalContext:
        "Howard Florey وErnst Boris Chain وناس معاهم في أكسفورد رجعو للمسالة في آخر الثلاثينيات. مع Norman Heatley وآخرين، نقاو بنسلين كافي باش يجربوه، وفي أول الأربعينيات بينو إنه يداوي العدوى. جائزة نوبل في الفيزيولوجيا أو الطب 1945 تشاركوها Fleming وChain وFlorey.",
      whyItMatters:
        "البنسلين ولى أول مضاد حيوي مستعمل ياسر ضد عدوى البكتيريا. الاكتشاف وتطوير الدوا كانو مرحلتين مختلفين، وداروهم فرق مختلفين.",
      impact:
        "الإنتاج في الحرب، خصوصًا مع مختبرات ومصانع في أمريكا، خلا الكميات الكبيرة ممكنة. منظمة نوبل تعطي الفضل للثلاثة مع بعض على الاكتشاف وعلى العلاج، ما هوش لـ Fleming بوحدو.",
    },
  },
  "world-wide-web": {
    fr: {
      status: reviewed,
      summary:
        "En mars 1989, Tim Berners-Lee, au CERN, a écrit une proposition de système d’information lié pour les scientifiques. Avec Robert Cailliau, il l’a formalisée en 1990. À la fin de 1990, le premier serveur et le premier navigateur web tournaient au CERN. Le CERN a diffusé le logiciel plus largement en 1991.",
      historicalContext:
        "Les scientifiques du CERN travaillaient dans de nombreux instituts et avaient besoin d’un moyen de partager des documents. Le web utilisait l’hypertexte sur des réseaux informatiques déjà existants. Il n’était pas la création de ces réseaux, et il n’était pas ARPANET.",
      whyItMatters:
        "Le web a donné aux gens une façon commune de publier des documents et de suivre des liens entre eux. Le 30 avril 1993, le CERN a placé le logiciel du web dans le domaine public, ce qui a retiré un obstacle de licence à sa diffusion.",
      impact:
        "Ce qui avait commencé comme un outil de communication pour la recherche est devenu un système d’information public. Berners-Lee a mené la conception ; Cailliau, Nicola Pellow et d’autres collègues du CERN ont contribué aux premiers logiciels.",
    },
    ar: {
      status: reviewed,
      summary:
        "في مارس 1989 كتب Tim Berners-Lee، العامل في CERN، اقتراحًا لنظام معلومات مترابط للعلماء. مع Robert Cailliau صاغه في 1990. بحلول نهاية 1990 كان أول خادم وأول متصفح للويب يعملان في CERN. نشر CERN البرمجية على نطاق أوسع في 1991.",
      historicalContext:
        "كان علماء CERN يعملون عبر معاهد كثيرة ويحتاجون طريقة لمشاركة الوثائق. استعمل الويب النص الفائق فوق شبكات حواسيب موجودة أصلًا. لم يكن إنشاء تلك الشبكات، ولم يكن ARPANET.",
      whyItMatters:
        "أعطى الويب الناس طريقة مشتركة لنشر الوثائق واتباع الروابط بينها. في 30 أبريل 1993 وضع CERN برمجية الويب في الملك العام، فأزال حاجز ترخيص أمام انتشارها.",
      impact:
        "ما بدأ أداة لاتصال البحث صار نظام معلومات عامًا. قاد Berners-Lee التصميم، وساهم Cailliau وNicola Pellow وزملاء آخرون في CERN في البرمجيات الأولى.",
    },
    mey: {
      status: curated,
      summary:
        "في مارس 1989، Tim Berners-Lee في CERN كتب اقتراح لنظام معلومات مربوط للعلماء. مع Robert Cailliau رتّبوه في 1990. في آخر 1990 أول خادم وأول متصفح للويب كانو خدامين في CERN. CERN نشر البرنامج أوسع في 1991.",
      historicalContext:
        "علماء CERN كانو خدامين في معاهد ياسر، وكانو محتاجين طريقة يتقاسمو بيها الوثائق. الويب استعمل النص الفائق على شبكات كاينة من قبل. ما كانش هو اللي صايب هاذك الشبكات، وما كانش ARPANET.",
      whyItMatters:
        "الويب عطى الناس طريقة واحدة ينشرو بيها الوثائق ويتبعو الروابط. في 30 أبريل 1993 CERN حط برنامج الويب في الملك العام، ونحى عائق الرخصة.",
      impact:
        "اللي بدا أداة للهدرة بين الباحثين ولى نظام معلومات للناس. Berners-Lee قاد التصميم، وCailliau وNicola Pellow وناس آخرين في CERN شاركو في البرامج الأولى.",
    },
  },
  alexnet: {
    fr: {
      status: reviewed,
      summary:
        "En 2012, Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton ont décrit un réseau de neurones convolutif profond pour classer des photographies ImageNet. Leur article est la source habituellement surnommée AlexNet. Une variante a gagné le défi ImageNet de 2012.",
      historicalContext:
        "ImageNet était une grande collection de photographies étiquetées, utilisée pour un concours annuel de reconnaissance. L’article de 2012 indique que l’erreur top-5 du réseau dans ce concours était de 15,3 pour cent, contre 26,2 pour cent pour la meilleure entrée suivante.",
      whyItMatters:
        "Le résultat a convaincu beaucoup de chercheurs que les réseaux convolutifs profonds pouvaient dépasser les méthodes antérieures de classement d’images sur ce banc d’essai. Il n’a pas à lui seul créé les systèmes de texte plus tardifs, et c’était un article collectif, pas l’histoire d’un seul inventeur.",
      impact:
        "Les réseaux convolutifs ont ensuite été utilisés beaucoup plus largement pour des tâches visuelles. Les chiffres ci-dessus sont les scores de concours rapportés par les auteurs, pas une mesure de compréhension.",
    },
    ar: {
      status: reviewed,
      summary:
        "في 2012 وصف Alex Krizhevsky وIlya Sutskever وGeoffrey Hinton شبكة عصبية تلافيفية عميقة لتصنيف صور ImageNet. مقالتهم هي المصدر الذي يُلقب عادة AlexNet. فازت نسخة في تحدي ImageNet لعام 2012.",
      historicalContext:
        "كانت ImageNet مجموعة كبيرة من الصور الموسومة، تُستعمل في مسابقة تعرف سنوية. تذكر مقالة 2012 أن خطأ الشبكة من النوع top-5 في تلك المسابقة كان 15.3 بالمئة، مقابل 26.2 بالمئة لأفضل مشاركة تالية.",
      whyItMatters:
        "أقنع الناتج كثيرًا من الباحثين بأن الشبكات التلافيفية العميقة تستطيع التفوق على طرق تصنيف الصور السابقة في هذا الاختبار. لم ينشئ وحده أنظمة النص اللاحقة، وكان مقالة جماعة، لا قصة مخترع واحد.",
      impact:
        "استُعملت الشبكات التلافيفية بعد ذلك على نطاق أوسع بكثير للمهام البصرية. الأرقام أعلاه هي درجات المسابقة التي أبلغ عنها المؤلفون، لا مقياسًا للفهم.",
    },
    mey: {
      status: curated,
      summary:
        "في 2012، Alex Krizhevsky وIlya Sutskever وGeoffrey Hinton وصفو شبكة عصبية تلافيفية عميقة باش تصنف صور ImageNet. مقالتهم هي المصدر اللي يتسمى عادة AlexNet. نسخة منها ربحات تحدي ImageNet تاع 2012.",
      historicalContext:
        "ImageNet كانت مجموعة كبيرة من الصور المعلمة، لمسابقة تعرف كل عام. مقالة 2012 تقول خطأ الشبكة top-5 في المسابقة كان 15.3 بالمئة، مقابل 26.2 بالمئة للي جا من بعد.",
      whyItMatters:
        "النتيجة قنعت بزاف من الباحثين إن الشبكات التلافيفية العميقة تقدر تتفوق على الطرق القديمة في هاذ الاختبار. ما صايباتش بوحدها أنظمة النص اللي جات، وكانت مقالة جماعة، ما هيش قصة مخترع واحد.",
      impact:
        "الشبكات التلافيفية من بعد استعملوها ياسر في مهام الشوف. الأرقام هاذو درجات المسابقة اللي قالوهم المؤلفين، ما همش مقياس للفهم.",
    },
  },
  "transformer-2017": {
    fr: {
      status: reviewed,
      summary:
        "En 2017, Ashish Vaswani et ses collègues chez Google ont publié « Attention Is All You Need ». L’article présente le Transformer, une architecture de réseau pour traduire du texte qui s’appuie sur l’attention et n’utilise pas la récurrence.",
      historicalContext:
        "Les auteurs travaillaient sur la traduction automatique. L’article compare l’architecture à des modèles récurrents et convolutifs utilisés pour cette tâche. C’est un article de méthode, pas une affirmation qu’une machine comprend le langage.",
      whyItMatters:
        "L’architecture a été largement réutilisée pour des systèmes de texte plus tardifs. Réutiliser une architecture n’est pas la même chose qu’un article inventant ces produits plus tardifs.",
      impact:
        "Les modèles fondés sur l’attention sont devenus une brique courante de la technologie du langage. EVOLVE peut lui-même utiliser un petit encodeur Transformer (multilingual-e5-small, dans le pack IA hors ligne facultatif) pour relier une question à une fiche par le sens. Il n’utilise pas de Transformer génératif : chaque réponse vient d’un texte relu et enregistré.",
    },
    ar: {
      status: reviewed,
      summary:
        "في 2017 نشر Ashish Vaswani وزملاؤه في Google مقالة «Attention Is All You Need». تقدم المقالة Transformer، وهي بنية شبكة لترجمة النص تعتمد على الانتباه ولا تستعمل التكرار.",
      historicalContext:
        "كان المؤلفون يعملون على الترجمة الآلية. تقارن المقالة البنية بنماذج تكرارية وتلافيفية استُعملت لتلك المهمة. هي مقالة منهج، لا ادعاء بأن آلة تفهم اللغة.",
      whyItMatters:
        "أُعيد استعمال البنية على نطاق واسع في أنظمة نص لاحقة. إعادة استعمال بنية ليست هي أن مقالة واحدة اخترعت تلك المنتجات اللاحقة.",
      impact:
        "صارت النماذج القائمة على الانتباه لبنة شائعة في تقنية اللغة. يمكن لـ EVOLVE نفسه أن يستعمل مُرمِّز Transformer صغيرًا (multilingual-e5-small، ضمن حزمة الذكاء الاصطناعي الاختيارية دون اتصال) لربط السؤال بمدخل مخزَّن حسب المعنى. لكنه لا يستعمل Transformer توليديًا: كل إجابة مكتوبة من نص مراجع ومخزَّن.",
    },
    mey: {
      status: curated,
      summary:
        "في 2017، Ashish Vaswani والناس معاه في Google نشرو «Attention Is All You Need». المقالة تقدم Transformer، بنية شبكة تترجم النص بالانتباه، وما تستعملش التكرار.",
      historicalContext:
        "المؤلفين كانو خدامين على الترجمة الآلية. المقالة تقارن البنية بنماذج تكرارية وتلافيفية لنفس الخدمة. هاذي مقالة طريقة، ما هيش قول إن الآلة تفهم اللغة.",
      whyItMatters:
        "البنية تعاود استعمالها ياسر في أنظمة النص اللي جات. إعادة الاستعمال ما هيش إن مقالة وحدة اخترعت هاذك المنتجات.",
      impact:
        "النماذج اللي على الانتباه ولات قطعة معروفة في تقنية اللغة. EVOLVE يقدر يستعمل مرمّز Transformer صغير (multilingual-e5-small، في الباكة اللي ماهي لازمة) باش يربط السؤال بمعلومة مخزنة بالمعنى. ما يستعملش Transformer يولّد الكلام: كل رد مكتوب من كلام متراجع ومخزن.",
    },
  },
};

export function translationStatus(id: string, locale: "fr" | "ar" | "mey"): TranslationStatus | undefined {
  return entryTranslations[id]?.[locale].status;
}
