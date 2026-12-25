/* EP48 · Nói sao để người mình yêu hiểu, nghe sao để người mình yêu muốn nói. Mi (ngoc), Thành (phong), sếp (bo) */
phim('EP48', 858, () => {

S(0, 'den:k', 'arch@960,460', [sofa(960, 640), A('ngoc', 840, 'seat > sad talk'), A('phong', 1080, 'seat < calm'), T('paper', 1430, 260, 110, 0.65)])
S(5.55, 'den:k', 'fade', [A('phong', 780, '> talk +laptop'), A('ngoc', 1130, '< sad'), I('palette', 680, 175, 1.5, 5.55, 10.75), I('laptop', 680, 175, 1.5, 10.75)])
S(19.97, 'kitchen:m', 'push', [A('ngoc', 560, 'tb > calm talk'), A('phong', 1340, 'tb < wow'), TB(), T('rain', 960, 230, 115, 19.97, null, -0.7)])

S(29.23, 'dusk', 'arch@960,460', [I('talk', 660, 420, 2.2, 29.23), I('mail', 1260, 420, 2.2, 29.23)])
S(33.21, 'cream', 'push', [cards([[33.81, 'sign', C.sky], [37.15, 'sun', '#fff1cf'], [38.75, 'star', '#f6e3dc'], [41.20, 'people', '#e3efe0']], { kind: 'tag', y: 420, s: 1.9, gap: 360 })])
S(45.99, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 45.99), T('spiral', 1260, 420, 140, 49.32)])
S(59.33, 'dusk', 'push', [I('heart', 660, 420, 2.2, 59.33), I('cert', 1260, 420, 2.2, 61.99), I('no', 1370, 519, 0.88, 61.99+.7, null, { still: 1 })])
S(71.69, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 71.69), T('scale', 1260, 420, 140, 74.54)])

S(78.45, 'den:e', 'arch@960,460', [A('phong', 780, '> asks open'), A('ngoc', 1130, '< calm chin'), I('q', 680, 175, 1.5, 78.45)])
S(85.39, 'den:e', 'fade', [sofa(960, 640), A('ngoc', 840, 'seat > talk'), A('phong', 1080, 'seat < calm'), T('dots', 1430, 260, 110, 85.39)])
S(99.19, 'den:k', 'push', [sofa(960, 640), A('phong', 840, 'seat > tired'), A('ngoc', 1080, 'seat < tired'), T('bed', 1430, 260, 110, 99.19)])

S(108.47, 'den:k', 'arch@960,460', [A('ngoc', 780, '> sad talk'), A('phong', 1130, '< tired scratch'), I('clock', 680, 175, 1.5, 108.47)])
S(120.97, 'den:k', 'push', [A('phong', 780, '> flat talk'), A('ngoc', 1130, '< flat hips'), I('noodle', 680, 175, 1.5, 120.97)])
S(130.61, 'kitchen:e', 'fade', [A('ngoc', 560, 'tb > calm talk'), A('phong', 1340, 'tb < calm'), TB(), T('calendar', 960, 230, 115, 130.61, null, -0.7)])
S(137.19, 'kitchen:e', 'push', [A('ngoc', 560, 'tb > sad talk'), A('phong', 1340, 'tb < worry'), TB(), T('meal', 960, 230, 115, 137.19, null, -0.7)])
S(150.63, 'kitchen:e', 'fade', [A('phong', 560, 'tb > calm talk'), A('ngoc', 1340, 'tb < calm'), TB(), T('laptop', 960, 230, 115, 150.63, null, -0.7)])

S(160.03, 'dusk', 'arch@960,460', [I('paper', 960, 420, 2.6, 160.03), I('no', 1090, 537, 1.04, 160.03+.7, null, { still: 1 })])
S(174.11, 'rainwin:k', 'fade', [I('shield', 960, 420, 2.6, 174.11)])

S(180.17, 'cafe:n', 'arch@960,460', [A('ngoc', 560, 'tb > talk'), A('phong', 1340, 'tb < think'), TB(), T('spiral', 960, 230, 115, 180.17, null, -0.7)])
S(188.29, 'cream', 'fade', [half(-1, 'den:k', [A('ngoc', 960, '0 sad'), I('rain', 1190, 300, 1.4, 188.29)]), half(1, 'office:k', [A('phong', 960, '0 think chin'), I('paper', 1190, 300, 1.4, 191.59)])])
S(197.53, 'den:k', 'push', [A('phong', 780, '> flat talk'), A('ngoc', 1130, '< flat talk'), I('q', 680, 175, 1.5, 197.53)])
S(214.05, 'den:e', 'fade', [sofa(960, 640), A('phong', 840, 'seat > worry talk'), A('ngoc', 1080, 'seat < soft'), T('laptop', 1430, 260, 110, 214.05)])
S(225.99, 'dusk', 'push', [I('tag', 960, 420, 2.6, 225.99), I('no', 1090, 537, 1.04, 225.99+.7, null, { still: 1 })])

S(231.87, 'dusk', 'arch@960,460', [I('mask', 660, 420, 2.2, 231.87), I('eye', 1260, 420, 2.2, 231.87), I('no', 1370, 519, 0.88, 231.87+.7, null, { still: 1 })])
S(245.09, 'den:k', 'push', [A('phong', 780, '> worry scratch'), A('ngoc', 1130, '< sad'), I('paper', 680, 175, 1.5, 245.09)])
S(257.17, 'office:n', 'fade', [A('bo', 790, '> flat talk'), A('ngoc', 1110, '< worry chin'), I('star', 1500, 290, 1.4, 257.17)])
S(270.67, 'den:e', 'push', [sofa(960, 640), A('phong', 840, 'seat > calm talk'), A('ngoc', 1080, 'seat < soft'), T('heart', 1430, 260, 110, 270.67)])
S(275.83, 'den:e', 'fade', [sofa(960, 640), A('ngoc', 840, 'seat > talk'), A('phong', 1080, 'seat < calm'), T('clock', 1430, 260, 110, 275.83)])

S(288.75, 'class:n', 'arch@960,460', [A('nhan', 380, '> talk write +book'), I('talk', 890, 270, 1.5, 288.75), I('heart', 1110, 270, 1.5, 300.73)])
S(302.05, 'cream', 'fade', [cards([[302.65, 'eye', '#fff1cf'], [306.65, 'star', '#f6e3dc'], [307.64, 'heart', '#e3efe0']], { y: 420, s: 2.1, gap: 430 })])
S(309.78, 'dusk', 'push', [I('cert', 660, 420, 2.2, 309.78), I('no', 770, 519, 0.88, 309.78+.7, null, { still: 1 }), I('people', 1260, 420, 2.2, 319.59)])
S(326.01, 'class:e', 'fade', [A('nhan', 380, '> calm write +book'), I('heart', 890, 270, 1.5, 326.01), I('handsh', 1110, 270, 1.5, 326.01)])
S(339.41, 'dusk', 'push', [I('talk', 660, 420, 2.2, 339.41), I('star', 1260, 420, 2.2, 339.41), I('no', 1370, 519, 0.88, 339.41+.7, null, { still: 1 })])
S(349.65, 'dock:e', 'fade', [A('ban', 790, '> calm down'), A('lan', 1110, '< soft down'), I('q', 960, 220, 1.6, 349.65)])
S(358.43, 'class:n', 'push', [A('nhan', 380, '> calm write +book'), I('book', 890, 270, 1.5, 358.43), I('heart', 1110, 270, 1.5, 364.75)])

S(373.09, 'dusk', 'arch@960,460', [I('check', 960, 420, 2.6, 373.09), I('no', 1090, 537, 1.04, 373.09+.7, null, { still: 1 })])
S(382.83, 'den:k', 'push', [sofa(960, 640), A('phong', 840, 'seat > calm talk'), A('ngoc', 1080, 'seat < sad'), T('q', 1430, 260, 110, 382.83)])
S(395.39, 'den:k', 'fade', [A('phong', 780, '> smile talk'), A('ngoc', 1130, '< flat hips'), I('mask', 680, 175, 1.5, 395.39)])

S(407.21, 'room:k', 'arch@960,460', [A('ngoc', 700, 'mid > think chin'), T('q', 1290, 310, 145, 407.21, null, -0.9)])
S(410.91, 'den:k', 'fade', [A('ngoc', 780, '> angry talk', [416.15, 'sad']), A('phong', 1130, '< calm hips'), I('bolt', 680, 175, 1.5, 410.91, 416.15), I('star', 680, 175, 1.5, 416.15)])
S(419.53, 'den:k', 'push', [sofa(960, 640), A('phong', 840, 'seat > calm'), A('ngoc', 1080, 'seat < talk'), T('clock', 1430, 260, 110, 419.53)])
S(428.43, 'dusk', 'fade', [I('cert', 660, 420, 2.2, 428.43), I('no', 770, 519, 0.88, 428.43+.7, null, { still: 1 }), I('q', 1260, 420, 2.2, 434.76)])

S(439.35, 'den:k', 'arch@960,460', [A('ngoc', 780, '> sad talk'), A('phong', 1130, '< think chin'), I('man', 680, 175, 1.5, 439.35)])
S(447.51, 'den:k', 'fade', [sofa(960, 640), A('phong', 840, 'seat > calm talk'), A('ngoc', 1080, 'seat < calm'), T('heart', 1430, 260, 110, 447.51)])
S(459.05, 'den:k', 'push', [sofa(960, 640), A('ngoc', 840, 'seat > talk'), A('phong', 1080, 'seat < calm'), T('paper', 1430, 260, 110, 459.05)])
S(465.29, 'dusk', 'fade', [I('cert', 660, 420, 2.2, 465.29), I('no', 770, 519, 0.88, 465.29+.7, null, { still: 1 }), I('talk', 1260, 420, 2.2, 470.89)])
S(479.07, 'den:k', 'push', [A('phong', 780, '> angry talk'), A('ngoc', 1130, '< angry cross'), I('bolt', 680, 175, 1.5, 479.07)])

S(487.17, 'cafe:e', 'arch@960,460', [A('phong', 560, 'tb > asks'), A('ngoc', 1340, 'tb < think'), TB(), T('q', 960, 230, 115, 487.17, null, -0.7)])
S(500.95, 'dusk', 'push', [I('bang', 960, 420, 2.6, 500.95)])
S(515.35, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 515.35), I('cert', 1260, 420, 2.2, 521.22), I('no', 1370, 519, 0.88, 521.22+.7, null, { still: 1 })])

S(522.87, 'room:e', 'arch@960,460', [A('ngoc', 700, 'mid > think chin'), T('heart', 1290, 310, 145, 522.87, null, -0.9)])
S(535.85, 'kitchen:e', 'fade', [A('phong', 560, 'tb > calm talk'), A('ngoc', 1340, 'tb < calm'), TB(), T('laptop', 960, 230, 115, 535.85, null, -0.7)])
S(547.05, 'dusk', 'push', [I('handsh', 660, 420, 2.2, 547.05), I('no', 770, 519, 0.88, 547.05+.7, null, { still: 1 }), I('eye', 1260, 420, 2.2, 550.13)])
S(553.31, 'dusk', 'fade', [I('tag', 660, 420, 2.2, 553.31), I('fence', 1260, 420, 2.2, 555.29)])

S(560.59, 'dock:e', 'arch@960,460', [A('ngoc', 780, '0 shy scratch'), I('lock', 1420, 300, 1.8, 560.59)])
S(575.31, 'dusk', 'fade', [I('mask', 660, 420, 2.2, 575.31), I('mail', 1260, 420, 2.2, 583.07)])
S(586.15, 'cafe:e', 'push', [A('lan', 560, 'tb > calm talk'), A('duy', 1340, 'tb < smile'), TB(), T('key', 960, 230, 115, 586.15, null, -0.7)])
S(595.59, 'dusk', 'fade', [I('star', 660, 420, 2.2, 595.59), I('handsh', 1260, 420, 2.2, 595.59)])
S(602.59, 'kitchen:n', 'push', [A('bo', 560, 'tb > flat talk'), A('be', 1340, 'tb < sad'), TB(), T('dots', 960, 230, 115, 602.59, null, -0.7)])
S(613.53, 'room:k', 'fade', [A('co', 700, 'mid > sad'), T('lock', 1290, 310, 145, 613.53, null, -0.9)])
S(619.47, 'dusk', 'push', [I('eye', 660, 420, 2.2, 619.47), I('q', 1260, 420, 2.2, 625.05)])
S(629.07, 'dusk', 'fade', [I('sprout', 660, 420, 2.2, 629.07), I('family', 1260, 420, 2.2, 637.48)])

S(640.65, 'room:k', 'arch@960,460', [A('ngoc', 640, 'mid phone > sad'), chatI(1310, 440, .92, [[640.65, 0, 'check', 150], [647.92, 1, 'q', 150]])])
S(653.49, 'dusk', 'fade', [I('chat', 660, 420, 2.2, 653.49), I('q', 1260, 420, 2.2, 653.49)])
S(665.25, 'room:k', 'push', [A('ngoc', 700, 'mid > soft ear'), T('plane', 1290, 310, 145, 665.25, null, -0.9)])
S(669.48, 'dock:e', 'fade', [A('ngoc', 780, '0 calm down'), I('heart', 1420, 300, 1.8, 669.48)])

S(683.79, 'room:k', 'arch@960,460', [A('ngoc', 700, 'mid > calm write +paper'), T('mail', 1290, 310, 145, 683.79, null, -0.9)])
S(695.69, 'den:e', 'fade', [A('ngoc', 780, '> calm down'), A('phong', 1130, '< calm down'), I('chat', 680, 175, 1.5, 695.69, 702.52), I('clock', 680, 175, 1.5, 702.52)])
S(704.71, 'dusk', 'push', [I('talk', 660, 420, 2.2, 704.71), T('scale', 1260, 420, 140, 709.45)])
S(714.21, 'den:k', 'fade', [A('ngoc', 780, '> asks open'), A('phong', 1130, '< tired scratch'), I('clock', 680, 175, 1.5, 714.21)])
S(720.35, 'cream', 'push', [cards([[720.35, 'car', '#f6e3dc'], [722.12, 'baby', '#e3efe0'], [723.81, 'laptop', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(734.21, 'room:k', 'fade', [A('co', 700, 'mid > flat cross'), T('calendar', 1290, 310, 145, 734.21, null, -0.9)])

S(746.95, 'den:k', 'arch@960,460', [A('ngoc', 780, '> flat talk'), A('phong', 1130, '< sad'), I('talk', 680, 175, 1.5, 746.95), I('no', 755, 242, 0.6, 746.95+.7, null, { still: 1 })])
S(756.59, 'den:k', 'fade', [A('phong', 780, '> calm talk'), A('ngoc', 1130, '< calm hips'), I('rain', 680, 175, 1.5, 756.59)])
S(763.61, 'den:k', 'push', [sofa(960, 640), A('ngoc', 840, 'seat > talk'), A('phong', 1080, 'seat < calm'), T('clock', 1430, 260, 110, 763.61)])
S(771.79, 'den:k', 'fade', [sofa(960, 640), A('ngoc', 840, 'seat > calm talk'), A('phong', 1080, 'seat < wry'), T('paper', 1430, 260, 110, 771.79)])
S(778.73, 'cafe:e', 'push', [A('phong', 560, 'tb > asks'), A('ngoc', 1340, 'tb < think'), TB(), T('q', 960, 230, 115, 778.73, null, -0.7)])
S(792.31, 'cafe:e', 'fade', [A('ngoc', 560, 'tb > talk'), A('phong', 1340, 'tb < calm'), TB(), T('calendar', 960, 230, 115, 792.31, null, -0.7)])
S(796.69, 'dusk', 'push', [I('sign', 660, 420, 2.2, 796.69), I('bolt', 1260, 420, 2.2, 800.35), I('no', 1370, 519, 0.88, 800.35+.7, null, { still: 1 })])
S(805.01, 'den:e', 'fade', [A('phong', 780, '> wry talk'), A('ngoc', 1130, '< smile chest'), I('talk', 680, 175, 1.5, 805.01)])
S(812.81, 'dusk', 'push', [I('mask', 660, 420, 2.2, 812.81), I('no', 770, 519, 0.88, 812.81+.7, null, { still: 1 }), I('handsh', 1260, 420, 2.2, 815.89)])

S(827.17, 'office:k', 'arch@960,460', [A('ngoc', 960, '0 calm +laptop'), I('paper', 1270, 270, 1.4, 827.17)])
S(833.13, 'den:k', 'push', [sofa(960, 640), A('phong', 840, 'seat > asks'), A('ngoc', 1080, 'seat < soft talk'), T('heart', 1430, 260, 110, 833.13)])
S(845.29, 'den:k', 'fade', [A('ngoc', 780, '> smile +laptop'), A('phong', 1130, '< smile chest'), I('sign', 680, 175, 1.5, 845.29)])
S(851.61, 'sill:k', 'fade', [I('paper', 780, 400, 2.1, 851.61), I('handsh', 1160, 400, 2.1, 854.41)])

})
