// Vocabulário: palavra:leitura em kana:romaji:significados (separados por |)
const vocabLevels=[
 {name:'Primeiras palavras',description:'Palavras do dia a dia com os kanji do nível 1.',list:`日本:にほん:nihon:Japão
日本語:にほんご:nihongo:japonês|língua japonesa
人:ひと:hito:pessoa
大人:おとな:otona:adulto
子供:こども:kodomo:criança
今日:きょう:kyou:hoje
明日:あした:ashita:amanhã
昨日:きのう:kinou:ontem
毎日:まいにち:mainichi:todos os dias|diariamente
水:みず:mizu:água
山:やま:yama:montanha
川:かわ:kawa:rio
火山:かざん:kazan:vulcão
月曜日:げつようび:getsuyoubi:segunda-feira|segunda
日曜日:にちようび:nichiyoubi:domingo
一月:いちがつ:ichigatsu:janeiro
一人:ひとり:hitori:uma pessoa|sozinho
二人:ふたり:futari:duas pessoas|dupla
口:くち:kuchi:boca
目:め:me:olho|olhos
手:て:te:mão
上手:じょうず:jouzu:habilidoso|bom em
下手:へた:heta:desajeitado|ruim em
大学:だいがく:daigaku:universidade|faculdade
中国:ちゅうごく:chuugoku:China`},
 {name:'Dia a dia',description:'Pessoas, lugares e rotina.',list:`学生:がくせい:gakusei:estudante|aluno
先生:せんせい:sensei:professor|professora|mestre
友達:ともだち:tomodachi:amigo|amiga|amigos
名前:なまえ:namae:nome
家族:かぞく:kazoku:família
父:ちち:chichi:pai
母:はは:haha:mãe
男の子:おとこのこ:otokonoko:menino
女の子:おんなのこ:onnanoko:menina
会社:かいしゃ:kaisha:empresa|companhia
仕事:しごと:shigoto:trabalho|emprego
電車:でんしゃ:densha:trem
駅:えき:eki:estação
道:みち:michi:caminho|rua|estrada
店:みせ:mise:loja
外国:がいこく:gaikoku:exterior|país estrangeiro
外国人:がいこくじん:gaikokujin:estrangeiro
時間:じかん:jikan:tempo|hora|horas
朝ご飯:あさごはん:asagohan:café da manhã
晩ご飯:ばんごはん:bangohan:jantar
食べ物:たべもの:tabemono:comida|alimento
飲み物:のみもの:nomimono:bebida
買い物:かいもの:kaimono:compras
今年:ことし:kotoshi:este ano
東京:とうきょう:toukyou:Tóquio`},
 {name:'Verbos e adjetivos',description:'Ações e qualidades mais comuns.',list:`食べる:たべる:taberu:comer
飲む:のむ:nomu:beber
見る:みる:miru:ver|olhar|assistir
聞く:きく:kiku:ouvir|escutar|perguntar
話す:はなす:hanasu:falar|conversar
読む:よむ:yomu:ler
書く:かく:kaku:escrever
行く:いく:iku:ir
来る:くる:kuru:vir
帰る:かえる:kaeru:voltar|voltar para casa|retornar
買う:かう:kau:comprar
売る:うる:uru:vender
作る:つくる:tsukuru:fazer|criar|produzir
使う:つかう:tsukau:usar|utilizar
休む:やすむ:yasumu:descansar|folgar|faltar
働く:はたらく:hataraku:trabalhar
分かる:わかる:wakaru:entender|compreender
知る:しる:shiru:saber|conhecer
思う:おもう:omou:pensar|achar
考える:かんがえる:kangaeru:pensar|considerar|refletir
新しい:あたらしい:atarashii:novo
古い:ふるい:furui:velho|antigo
高い:たかい:takai:alto|caro
安い:やすい:yasui:barato
楽しい:たのしい:tanoshii:divertido|agradável`},
 {name:'Ideias e sociedade',description:'Palavras abstratas, como as de textos e provas.',list:`意味:いみ:imi:significado|sentido
理由:りゆう:riyuu:razão|motivo
気持ち:きもち:kimochi:sentimento|sensação
自分:じぶん:jibun:si mesmo|eu mesmo|próprio
病気:びょうき:byouki:doença
医者:いしゃ:isha:médico
経済:けいざい:keizai:economia
政治:せいじ:seiji:política
法律:ほうりつ:houritsu:lei|legislação
権利:けんり:kenri:direito
議論:ぎろん:giron:discussão|debate
意識:いしき:ishiki:consciência
確認:かくにん:kakunin:confirmação|verificação
判断:はんだん:handan:julgamento|decisão|avaliação
関係:かんけい:kankei:relação|relacionamento
環境:かんきょう:kankyou:meio ambiente|ambiente
資源:しげん:shigen:recursos|recurso
責任:せきにん:sekinin:responsabilidade
主張:しゅちょう:shuchou:alegação|afirmação|posição|argumento
合意:ごうい:goui:acordo|consenso
両社:りょうしゃ:ryousha:ambas as empresas|as duas empresas
隔たり:へだたり:hedatari:distância|diferença|lacuna
偏り:かたより:katayori:desequilíbrio|viés|tendência
区切り:くぎり:kugiri:divisão|pausa|separação
仕切り:しきり:shikiri:divisória|partição`}
].map((l,i)=>({...l,entries:l.list.split('\n').map(line=>{const[char,kana,romaji,m]=line.split(':');const answers=m.split('|');return{char,kana,romaji,type:'vocab',level:i+1,answers,display:answers.slice(0,3).join(' / ')};})}));
