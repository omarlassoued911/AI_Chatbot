import type { TopicId } from "../engines/topics.ts";

export type AnswerKind = "definition" | "explanation" | "history" | "importance" | "more";

type Answers = Record<TopicId, Record<AnswerKind, string>>;

const fr: Answers = {
  "artificial-intelligence": {
    definition:
      "L’intelligence artificielle est le domaine des machines qui accomplissent des tâches demandant souvent un jugement humain, comme reconnaître des formes, chercher une décision ou répondre au langage. Elle comprend beaucoup de méthodes, pas une seule technique.",
    explanation:
      "Un système construit pour l’une de ces tâches suit une méthode choisie par ses concepteurs : des règles, une recherche, un modèle statistique, ou une combinaison. La méthode limite ce que le système peut faire. La génération 2 ne fait que noter des mots et remplir un modèle.",
    history:
      "Le nom « artificial intelligence » a été proposé pour le Dartmouth Summer Research Project de 1956 par John McCarthy, avec Marvin Minsky, Nathaniel Rochester et Claude Shannon parmi les organisateurs. La recherche sur la logique, le calcul et l’apprentissage est plus ancienne et a impliqué beaucoup de personnes. La rencontre est une étape pour le nom, pas l’invention de machines pensantes par une seule personne.",
    importance:
      "Le domaine compte parce que des décisions automatisées se trouvent aujourd’hui dans des outils ordinaires, et la méthode derrière une réponse change la confiance qu’elle mérite. Une liste de règles et un modèle statistique ne justifient pas le même genre de confiance.",
    more:
      "Suite du sujet précédent : l’intelligence artificielle. Le nom de Dartmouth est devenu une bannière de recherche. Les travaux suivants ont utilisé des méthodes différentes, dont les règles, la recherche et l’apprentissage statistique. Ces méthodes ne partagent pas une seule définition de l’intelligence.",
  },
  turing: {
    definition:
      "Alan Turing était un mathématicien qui a demandé comment juger le comportement d’une machine. Dans son article de 1950 « Computing Machinery and Intelligence », publié dans la revue Mind, il a décrit un jeu de l’imitation dans lequel une personne essaie de distinguer une machine d’un humain à partir de réponses écrites.",
    explanation:
      "Le jeu de l’imitation ne regarde pas à l’intérieur d’une machine. Il compare des réponses qu’une personne peut voir. Une réponse d’apparence semblable ne montrerait pas, à elle seule, qu’une machine comprend.",
    history:
      "Turing a publié cet article dans Mind en 1950. Il n’a pas fondé seul le domaine plus tardif de l’intelligence artificielle, et l’article est un argument sur un test, pas un programme de conversation qui fonctionne.",
    importance:
      "L’article compte encore parce qu’il sépare le comportement observable des affirmations sur une compréhension intérieure. Cette distinction est utile quand un programme produit un texte fluide.",
    more:
      "Suite du sujet précédent : Turing. Le jeu de l’imitation est un test de réponses, pas un plan pour ELIZA ni pour les systèmes de texte plus tardifs. Il a aussi laissé place au désaccord sur le fait que le test mesure la bonne chose.",
  },
  eliza: {
    definition:
      "ELIZA était un programme écrit par Joseph Weizenbaum au MIT au milieu des années 1960. Il transformait les phrases d’une personne avec des règles de correspondance, dont un script qui les renvoyait dans le style d’un thérapeute rogérien. Il ne comprenait pas les mots.",
    explanation:
      "ELIZA cherchait des motifs et remplissait une phrase préparée. Si aucun motif ne correspondait, il pouvait utiliser une invite générique. Le même motif produisait le même genre de réponse parce que la réponse était assemblée à partir de règles.",
    history:
      "Weizenbaum a décrit ELIZA dans l’article de 1966 des Communications of the ACM, « ELIZA — a computer program for the study of natural language communication between man and machine ». Le programme appartient aux années 1960, avant le point de départ 2006 de cette exposition.",
    importance:
      "ELIZA compte parce que certaines personnes ont lu de la compréhension dans une procédure qui ne faisait que réarranger leurs propres mots. Weizenbaum a traité cette réaction comme un avertissement sur la confiance accordée aux réponses des machines.",
    more:
      "Suite du sujet précédent : ELIZA. Le script du thérapeute est la partie célèbre, pas tout le programme. D’autres scripts étaient possibles. Aucun ne donnait au programme un modèle du monde ; ils ajoutaient des motifs.",
  },
  robot: {
    definition:
      "Un robot est une machine construite pour percevoir quelque chose de son entourage et pour bouger ou agir. Le mot est souvent rattaché à la pièce de Karel Čapek, R.U.R., en 1920. Les machines elles-mêmes viennent de beaucoup de concepteurs, pas d’un seul inventeur.",
    explanation:
      "Un robot a besoin d’un moyen d’agir, d’une perception et d’une méthode de commande. Cette méthode peut être une séquence fixe ou une forme plus tardive de décision. Le mot seul ne dit pas quelle méthode est à l’intérieur.",
    history:
      "La pièce de Čapek a popularisé le mot robot en 1920. Des machines industrielles et de recherche ont ensuite été construites par beaucoup de groupes. Aucune année unique ne fait de cette histoire une seule invention.",
    importance:
      "Les robots comptent quand l’action d’une machine touche le monde physique. Un mauvais mouvement est différent d’une mauvaise phrase, donc la méthode de commande doit être examinée, pas seulement l’étiquette.",
    more:
      "Suite du sujet précédent : les robots. Appeler un programme un robot ne signifie pas qu’il a un corps. Dans cette exposition, le mot est réservé aux machines qui agissent, pas à une liste de règles de conversation.",
  },
  computer: {
    definition:
      "Un ordinateur, au sens moderne, est une machine qui stocke des instructions et des données et exécute ces instructions. Aucune personne seule ne l’a inventé. Plusieurs projets des années 1930 et 1940 ont construit des machines programmables.",
    explanation:
      "La machine lit une instruction, change des données stockées ou son étape suivante, et répète. Ce qui ressemble à un jugement est le résultat de ces étapes et d’instructions écrites par des personnes.",
    history:
      "Des machines à calculer programmables ont été construites dans plusieurs pays dans les années 1930 et 1940, par des équipes plutôt que par un seul inventeur. Des appareils plus anciens avaient déjà mécanisé le calcul. Les historiens débattent encore de la priorité, donc ce modèle ne nomme aucun inventeur unique.",
    importance:
      "Les ordinateurs comptent ici parce que chaque génération de cette exposition est une procédure qui tourne sur l’un d’eux. La procédure peut être une courte liste de règles ou un système statistique plus tardif.",
    more:
      "Suite du sujet précédent : les ordinateurs. Les instructions stockées sont la rupture importante par rapport à une machine qui ne peut faire qu’un calcul fixe. Ce modèle n’attribue pas cette étape à un seul nom.",
  },
  internet: {
    definition:
      "L’internet est un réseau de réseaux qui transmet des données avec des protocoles partagés. Il n’a pas été créé par une seule personne. Un prédécesseur souvent cité est ARPANET, un réseau de recherche des États-Unis qui a commencé à fonctionner en 1969.",
    explanation:
      "Les ordinateurs s’accordent sur des adresses et sur la façon de découper et de transmettre les données. Ces accords, et non une machine centrale, permettent à des réseaux différents de passer des messages.",
    history:
      "Les premiers nœuds d’ARPANET fonctionnaient en 1969. L’internet plus large a pris forme plus tard, quand davantage de réseaux ont adopté des protocoles communs. Le travail a impliqué beaucoup de chercheurs et d’organisations. 1969 est une étape d’un réseau de recherche, pas la date de naissance de tout l’internet.",
    importance:
      "L’internet compte parce qu’il permet aux programmes et aux personnes d’échanger de l’information à distance. Cette exposition n’utilise pas un service distant pour écrire ses réponses.",
    more:
      "Suite du sujet précédent : l’internet. ARPANET est un prédécesseur, pas un synonyme de l’internet d’aujourd’hui. Traiter 1969 comme toute l’histoire laisserait de côté le travail plus tardif sur les protocoles et les réseaux.",
  },
};

const ar: Answers = {
  "artificial-intelligence": {
    definition:
      "الذكاء الاصطناعي مجال يعنى بآلات تؤدي مهام تحتاج غالبًا إلى حكم بشري، مثل التعرف على الأنماط أو البحث عن قرار أو الرد على اللغة. يشمل طرقًا كثيرة، لا تقنية واحدة.",
    explanation:
      "نظام مبني لإحدى هذه المهام يتبع طريقة اختارها مصمموه: قواعد، أو بحث، أو نموذج إحصائي، أو مزيج. الطريقة تحد ما يستطيع النظام فعله. الجيل 2 يقيس الكلمات فقط ويملأ قالبًا.",
    history:
      "اقترح John McCarthy اسم «artificial intelligence» لـ Dartmouth Summer Research Project عام 1956، وكان Marvin Minsky وNathaniel Rochester وClaude Shannon من المنظمين. البحث في المنطق والحساب والتعلم أقدم وشارك فيه كثير من الناس. اللقاء محطة للاسم، لا اختراع آلات مفكرة على يد شخص واحد.",
    importance:
      "المجال مهم لأن قرارات آلية صارت داخل أدوات عادية، والطريقة وراء الرد تغير مقدار الثقة التي يستحقها. قائمة قواعد ونموذج إحصائي لا يبرران النوع نفسه من الثقة.",
    more:
      "متابعة الموضوع السابق: الذكاء الاصطناعي. صار اسم Dartmouth راية بحث. استعمل العمل اللاحق طرقًا مختلفة، منها القواعد والبحث والتعلم الإحصائي. هذه الطرق لا تشترك في تعريف واحد للذكاء.",
  },
  turing: {
    definition:
      "كان Alan Turing عالم رياضيات سأل كيف يُحكم على سلوك الآلة. في مقالته عام 1950 «Computing Machinery and Intelligence»، المنشورة في مجلة Mind، وصف لعبة محاكاة يحاول فيها شخص أن يميز الآلة من الإنسان من ردود مكتوبة.",
    explanation:
      "لعبة المحاكاة لا تنظر داخل الآلة. تقارن ردودًا يستطيع الشخص رؤيتها. رد يبدو مشابهًا لا يُظهر وحده أن الآلة تفهم.",
    history:
      "نشر Turing تلك المقالة في Mind عام 1950. لم يؤسس وحده مجال الذكاء الاصطناعي اللاحق، والمقالة حجة عن اختبار، لا برنامج محادثة يعمل.",
    importance:
      "ما زالت المقالة مهمة لأنها تفصل السلوك المشاهد عن ادعاءات الفهم الداخلي. هذا التمييز مفيد حين ينتج برنامج نصًا سلسًا.",
    more:
      "متابعة الموضوع السابق: Turing. لعبة المحاكاة اختبار للردود، لا مخططًا لـ ELIZA ولا لأنظمة النص اللاحقة. وتركت أيضًا مجالًا للخلاف حول ما إذا كان الاختبار يقيس الشيء المناسب.",
  },
  eliza: {
    definition:
      "كان ELIZA برنامجًا كتبه Joseph Weizenbaum في MIT في منتصف ستينيات القرن العشرين. كان يحوّل جمل الشخص بقواعد مطابقة، ومنها نص يردها بأسلوب معالج روجري. لم يكن يفهم الكلمات.",
    explanation:
      "كان ELIZA يبحث عن أنماط ويملأ جملة معدة. إذا لم يطابق نمط، كان يمكنه استعمال مطالبة عامة. النمط نفسه ينتج النوع نفسه من الرد لأن الرد يُركب من قواعد.",
    history:
      "وصف Weizenbaum برنامج ELIZA في مقالة Communications of the ACM عام 1966 بعنوان «ELIZA — a computer program for the study of natural language communication between man and machine». ينتمي البرنامج إلى الستينيات، قبل نقطة بداية هذا المعرض في 2006.",
    importance:
      "ELIZA مهم لأن بعض الناس قرأوا فهمًا في إجراء لم يفعل سوى إعادة ترتيب كلماتهم. عامل Weizenbaum هذا الرد تحذيرًا بشأن الثقة في ردود الآلة.",
    more:
      "متابعة الموضوع السابق: ELIZA. نص المعالج هو الجزء المشهور، لا البرنامج كله. كانت نصوص أخرى ممكنة. لم يمنح أي منها البرنامج نموذجًا للعالم؛ أضافت أنماطًا.",
  },
  robot: {
    definition:
      "الروبوت آلة مبنية لتحس شيئًا في محيطها وتتحرك أو تتصرف. كثيرًا ما يُربط اللفظ بمسرحية Karel Čapek عام 1920 بعنوان R.U.R. الآلات نفسها جاءت من مصممين كثيرين، لا من مخترع واحد.",
    explanation:
      "يحتاج الروبوت وسيلة للفعل، وإحساسًا، وطريقة تحكم. قد تكون الطريقة تسلسلًا ثابتًا أو شكلًا لاحقًا من اتخاذ القرار. اللفظ وحده لا يقول أي طريقة في الداخل.",
    history:
      "أشاعت مسرحية Čapek كلمة روبوت في 1920. بنت جماعات كثيرة آلات صناعية وبحثية لاحقًا. لا سنة واحدة تجعل هذا التاريخ اختراعًا واحدًا.",
    importance:
      "الروبوتات مهمة حين يؤثر فعل الآلة في العالم المادي. الحركة الخاطئة تختلف عن الجملة الخاطئة، لذلك يجب فحص طريقة التحكم، لا التسمية فقط.",
    more:
      "متابعة الموضوع السابق: الروبوتات. تسمية برنامج روبوتًا لا تعني أن له جسدًا. في هذا المعرض اللفظ مخصص للآلات التي تتصرف، لا لقائمة قواعد محادثة.",
  },
  computer: {
    definition:
      "الحاسوب، بالمعنى الحديث، آلة تخزن التعليمات والبيانات وتنفذ تلك التعليمات. لم يخترعه شخص واحد. بنت مشاريع عدة في الثلاثينيات والأربعينيات آلات قابلة للبرمجة.",
    explanation:
      "تقرأ الآلة تعليمة، وتغير بيانات مخزنة أو خطوتها التالية، وتكرر. ما يبدو حكمًا هو نتيجة تلك الخطوات وتعليمات كتبها الناس.",
    history:
      "بُنيت آلات حوسبة قابلة للبرمجة في بلدان عدة في الثلاثينيات والأربعينيات، على يد فرق لا مخترع واحد. كانت أجهزة أقدم قد ميكنت الحساب أصلًا. ما زال المؤرخون يختلفون في الأولوية، لذلك هذا القالب لا يسمي مخترعًا واحدًا.",
    importance:
      "الحواسيب مهمة هنا لأن كل جيل من هذا المعرض إجراء يعمل على واحد منها. قد يكون الإجراء قائمة قواعد قصيرة أو نظامًا إحصائيًا لاحقًا.",
    more:
      "متابعة الموضوع السابق: الحواسيب. التعليمات المخزنة هي الانقطاع المهم عن آلة لا تفعل إلا حسابًا ثابتًا واحدًا. هذا القالب لا يمنح تلك الخطوة لاسم واحد.",
  },
  internet: {
    definition:
      "الإنترنت شبكة شبكات تمرر البيانات ببروتوكولات مشتركة. لم ينشئه شخص واحد. سلف يُذكر كثيرًا هو ARPANET، شبكة بحث أمريكية بدأت العمل في 1969.",
    explanation:
      "تتفق الحواسيب على عناوين وعلى كيفية تقسيم البيانات وإرسالها. هذه الاتفاقات، لا آلة مركزية واحدة، تتيح لشبكات مختلفة تمرير الرسائل.",
    history:
      "كانت عقد ARPANET الأولى تعمل بحلول 1969. تشكل الإنترنت الأوسع لاحقًا، حين تبنت شبكات أكثر بروتوكولات مشتركة. شارك في العمل باحثون ومنظمات كثيرة. عام 1969 محطة لشبكة بحث، لا تاريخ ميلاد الإنترنت كله.",
    importance:
      "الإنترنت مهم لأنه يتيح للبرامج والناس تبادل المعلومات عن بعد. هذا المعرض لا يستعمل خدمة بعيدة لكتابة ردوده.",
    more:
      "متابعة الموضوع السابق: الإنترنت. ARPANET سلف، لا مرادف لإنترنت اليوم. اعتبار 1969 القصة كلها يقفز عن عمل البروتوكولات والشبكات اللاحق.",
  },
};

const mey: Answers = {
  "artificial-intelligence": {
    definition:
      "الذكاء الاصطناعي هو المجال تاع الآلات اللي تدير خدمات غالبًا تحتاج حكم الواحد، كيما تعرف الأشكال، ولا تحوس على قرار، ولا ترد على الهدرة. فيه طرق ياسر، ما هيش طريقة وحدة.",
    explanation:
      "النظام المصايب لخدمة من هاذو يتبع طريقة اختاروها اللي صايبوه: قواعد، ولا بحث، ولا نموذج إحصائي، ولا خليط. الطريقة تحدد اشنو يقدر يدير. الطبقة 2 غير تقيس الكلمات وتعمر قالب.",
    history:
      "الاسم «artificial intelligence» اقترحه John McCarthy لـ Dartmouth Summer Research Project في 1956، ومعاه من المنظمين Marvin Minsky وNathaniel Rochester وClaude Shannon. البحث في المنطق والحساب والتعلم أقدم، وشارك فيه ناس ياسر. اللقاء محطة للاسم، ما هوش اختراع آلات تفكر على يد واحد.",
    importance:
      "المجال يهم لأن قرارات آلية ولات داخل أدوات عادية، والطريقة اللي ورا الرد تبدل قدّاش نثقو فيه. قائمة قواعد ونموذج إحصائي ما يستاهلوش نفس الثقة.",
    more:
      "نكملو الموضوع اللي فات: الذكاء الاصطناعي. اسم Dartmouth ولى راية للبحث. الخدمة اللي جات استعملت طرق مختلفة، منها القواعد والبحث والتعلم الإحصائي. هاذ الطرق ما عندهمش تعريف واحد للذكاء.",
  },
  turing: {
    definition:
      "Alan Turing كان عالم رياضيات سأل كيفاش نحكم على تصرف الآلة. في مقالته تاع 1950 «Computing Machinery and Intelligence»، في مجلة Mind، وصف لعبة تقليد: الواحد يحاول يفرق الآلة من الإنسان بالردود المكتوبة.",
    explanation:
      "لعبة التقليد ما تشوفش داخل الآلة. تقارن ردود الواحد يقدر يشوفهم. رد يشبه ما يبينش بوحدو إن الآلة فاهمة.",
    history:
      "Turing نشر هاذ المقالة في Mind عام 1950. ما أسسش بوحدو مجال الذكاء الاصطناعي اللي جاء، والمقالة كلام على اختبار، ما هيش برنامج هدرة خدام.",
    importance:
      "المقالة باقي تهم لأنها تفرق بين اللي نشوفوه وبين القول إن الفهم كاين من الداخل. هاذ الفرق ينفع كي البرنامج يكتب كلام سلس.",
    more:
      "نكملو الموضوع اللي فات: Turing. لعبة التقليد اختبار للردود، ما هيش خطة لـ ELIZA ولا لأنظمة النص اللي جات. وخليات بلاصة للخلاف واش الاختبار يقيس الحاجة الصح.",
  },
  eliza: {
    definition:
      "ELIZA برنامج كتبه Joseph Weizenbaum في MIT في نص الستينيات. يبدل جمل الواحد بقواعد تطابق، وفيها نص يرد كيما المعالج الروجري. ما كانش يفهم الكلمات.",
    explanation:
      "ELIZA يحوس على أنماط ويعمر جملة جاهزة. إلا ما طابق حتى نمط، يقدر يستعمل كلام عام. نفس النمط يعطي نفس نوع الرد لأن الرد متركب من قواعد.",
    history:
      "Weizenbaum وصف ELIZA في مقالة Communications of the ACM عام 1966، عنوانها «ELIZA — a computer program for the study of natural language communication between man and machine». البرنامج من الستينيات، قبل بداية هاذ المعرض في 2006.",
    importance:
      "ELIZA يهم لأن بعض الناس قراو فهم في خدمة ما دارت غير بدّلت كلامهم. Weizenbaum شاف هاذ الرد تحذير على الثقة في ردود الآلة.",
    more:
      "نكملو الموضوع اللي فات: ELIZA. نص المعالج هو الجزء المعروف، ما هوش البرنامج كامل. نصوص أخرى كانت ممكنة. حتى واحد منهم ما عطى للبرنامج نموذج للدنيا؛ زادو أنماط.",
  },
  robot: {
    definition:
      "الروبو آلة مصايبينها باش تشوف حاجة حوالينها وتتحرك ولا تتصرف. الكلمة غالبًا مربوطة بمسرحية Karel Čapek عام 1920، R.U.R. الآلات جات من ناس ياسر صايبوها، ما هيش مخترع واحد.",
    explanation:
      "الروبو محتاج طريقة يتصرف، وشوف، وطريقة تحكم. الطريقة تقدر تكون ترتيب ثابت ولا شكل من بعد باش يقرر. الكلمة بوحدها ما تقولش اشنو كاين داخل.",
    history:
      "مسرحية Čapek نشرت كلمة روبو في 1920. من بعد جماعات ياسر صايبو آلات للصناعة والبحث. ما كاينش عام واحد يخليه اختراع واحد.",
    importance:
      "الروبو يهم كي حركة الآلة تمس الدنيا الحقيقية. الحركة الغالطة ما هيش كيما الجملة الغالطة، لازم نشوفو طريقة التحكم، ما هوش الاسم بس.",
    more:
      "نكملو الموضوع اللي فات: الروبو. إلا سميت برنامج روبو، هذا ما يعنيش عنده بدن. في هاذ المعرض الكلمة للآلات اللي تتصرف، ما هيش لقائمة قواعد هدرة.",
  },
  computer: {
    definition:
      "الحاسوب، بالمعنى تاع تو، آلة تخزن التعليمات والبيانات وتديرهم. ما اخترعوش واحد بوحدو. مشاريع في الثلاثينيات والأربعينيات صايبو آلات تتبرمج.",
    explanation:
      "الآلة تقرا تعليمة، تبدل بيانات متخزنة ولا الخطوة اللي بعدها، وتعاود. اللي يبان حكم هو نتيجة هاذ الخطوات وتعليمات كتبوهوم الناس.",
    history:
      "آلات حساب تتبرمج تصايبو في بلدان ياسر في الثلاثينيات والأربعينيات، على يد فرق ما هوش مخترع واحد. أجهزة أقدم كانت حسابت من قبل. المؤرخين باقي يختلفو على الأولوية، لهاذا هاذ القالب ما يسمي حتى مخترع واحد.",
    importance:
      "الحواسيب يهمو هنا لأن كل طبقة من هاذ المعرض خدمة خدامة على واحد منهم. الخدمة تقدر تكون قائمة قواعد قصيرة ولا نظام إحصائي من بعد.",
    more:
      "نكملو الموضوع اللي فات: الحواسيب. التعليمات المتخزنة هي القطع المهم على آلة ما تدير غير حساب واحد ثابت. هاذ القالب ما يعطيش هاذ الخطوة لاسم واحد.",
  },
  internet: {
    definition:
      "الإنترنت شبكة شبكات تمرر البيانات بقواعد مشتركة. ما صايبوش واحد. سلف يتذكر ياسر هو ARPANET، شبكة بحث أمريكية بدات تخدم في 1969.",
    explanation:
      "الحواسيب يتفقو على العناوين وعلى كيفاش يقسمو البيانات ويصيفطوها. هاذ الاتفاقات، ما هيش آلة وحدة في الوسط، هي اللي تخلي الشبكات تمرر الكلام.",
    history:
      "النقط الأولى تاع ARPANET كانت خدامة في 1969. الإنترنت الواسع تشكل من بعد، كي شبكات أكثر خدات قواعد مشتركة. الخدمة فيها باحثين ومؤسسات ياسر. 1969 محطة لشبكة بحث، ما هوش ميلاد الإنترنت كامل.",
    importance:
      "الإنترنت يهم لأنه يخلي البرامج والناس يتبادلو المعلومات من بعيد. هاذ المعرض ما يستعملش خدمة بعيدة باش يكتب ردوده.",
    more:
      "نكملو الموضوع اللي فات: الإنترنت. ARPANET سلف، ما هوش نفس إنترنت اليوم. إلا حسبنا 1969 القصة كاملة، نكونو نسينو خدمة البروتوكولات والشبكات اللي جات.",
  },
};

export const generation2Answers: Record<"fr" | "ar" | "mey", Answers> = { fr, ar, mey };

export const generation2Comparisons: Record<"fr" | "ar" | "mey", Record<TopicId, string>> = {
  fr: {
    "artificial-intelligence": "L’intelligence artificielle nomme un domaine qui a beaucoup de méthodes.",
    turing: "L’article de Turing en 1950 décrit un test de réponses écrites.",
    eliza: "ELIZA est un programme des années 1960 qui réarrangeait des phrases avec des règles.",
    robot: "Les robots sont des machines qui perçoivent et agissent.",
    computer: "Les ordinateurs exécutent des instructions stockées.",
    internet: "L’internet relie des réseaux par des protocoles partagés.",
  },
  ar: {
    "artificial-intelligence": "الذكاء الاصطناعي اسم لمجال له طرق كثيرة.",
    turing: "مقالة Turing عام 1950 تصف اختبارًا لردود مكتوبة.",
    eliza: "ELIZA برنامج من الستينيات كان يعيد ترتيب الجمل بقواعد.",
    robot: "الروبوتات آلات تحس وتتصرف.",
    computer: "الحواسيب تنفذ تعليمات مخزنة.",
    internet: "الإنترنت يربط الشبكات ببروتوكولات مشتركة.",
  },
  mey: {
    "artificial-intelligence": "الذكاء الاصطناعي اسم لمجال فيه طرق ياسر.",
    turing: "مقالة Turing تاع 1950 توصف اختبار للردود المكتوبة.",
    eliza: "ELIZA برنامج من الستينيات كان يبدل الجمل بقواعد.",
    robot: "الروبو آلات تشوف وتتحرك.",
    computer: "الحواسيب تدير تعليمات متخزنة.",
    internet: "الإنترنت يربط الشبكات بقواعد مشتركة.",
  },
};
