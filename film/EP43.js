/* EP43 · Sự hấp dẫn của trai hư, gái hư và những người khó nắm bắt. Thu (thu), người đàn ông (hu), bạn nhóm nhạc (vu), bạn gái (ngoc) */
phim('EP43', 747, () => {

S(0.00, 'night:k', 'arch@960,460', [A('hu', 700, 'mid > flat hips'), T('tv', 1290, 310, 145, 0.00, null, -0.9)])
S(5.01, 'street:k', 'fade', [A('hu', 960, '0 flat cross'), T('q', 1330, 300, 130, 6.69)])
S(17.39, 'dusk', 'push', [I('book', 960, 420, 2.6, 17.39), I('no', 1090, 537, 1.04, 17.39+.7, null, { still: 1 })])
S(28.53, 'cream', 'fade', [half(-1, 'street:n', [A('le', 960, '0 happy open'), I('star', 1190, 300, 1.4, 28.53)]), half(1, 'cafe:n', [A('gioi', 960, 'tb 0 smile'), TB(), I('mask', 1190, 300, 1.4, 35.71)])])

S(40.71, 'street:e', 'arch@960,460', [A('hu', 770, '> smile down'), A('thu', 1100, '< shy scratch'), T('star', 960, 205, 105, 40.71)])
S(54.23, 'dusk', 'fade', [I('heart', 960, 420, 2.6, 54.23)])
S(66.93, 'room:k', 'push', [A('thu', 700, 'mid > tired down'), T('bed', 1290, 310, 145, 66.93, null, -0.9)])

S(75.95, 'kitchen:n', 'arch@960,460', [A('me', 560, 'tb > calm talk'), A('be', 1340, 'tb < calm'), TB(), T('clock', 960, 230, 115, 75.95, null, -0.7)])
S(89.83, 'street:e', 'push', [A('thu', 770, '> happy down'), A('hu', 1100, '< smile hips'), T('mirror', 960, 205, 105, 91.97)])
S(95.21, 'cream', 'fade', [cards([[95.21, 'music', '#fff1cf'], [97.56, 'shirt', '#f6e3dc'], [101.54, 'train', '#e3efe0']], { y: 420, s: 2.1, gap: 430 })])

S(102.85, 'stage', 'arch@960,460', [A('thu', 790, '> happy down'), A('hu', 1110, '< smile down'), T('music', 1450, 300, 120, 102.85)])
S(108.74, 'room:k', 'fade', [A('thu', 700, 'mid > soft phone'), T('music', 1290, 310, 145, 108.74, null, -0.9)])
S(119.17, 'room:e', 'push', [guong(1270, 470, 1, 'thu', ['soft']), A('thu', 640, 'back >'), T('star', 640, 185, 100, 119.17, null, 0.8)])
S(126.73, 'dusk', 'fade', [T('scale', 660, 420, 140, 126.73), I('sign', 1260, 420, 2.2, 133.50)])
S(136.11, 'walk:e', 'push', [A('hu', 770, '> happy down'), A('thu', 1100, '< laugh'), T('sun', 960, 205, 105, 136.11)])
S(148.41, 'dusk', 'fade', [I('photo', 660, 420, 2.2, 148.41), I('bang', 1260, 420, 2.2, 152.65)])

S(155.33, 'cream', 'arch@960,460', [cards([[155.93, 'music', C.sky], [159.63, 'train', '#fff1cf'], [161.19, 'shirt', '#f6e3dc']], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(168.81, 'class:n', 'fade', [A('nhan', 380, '> talk write +book'), I('heart', 890, 270, 1.5, 168.81), I('door', 1110, 270, 1.5, 175.33)])
S(180.63, 'dusk', 'push', [I('tag', 960, 420, 2.6, 180.63), I('no', 1090, 537, 1.04, 180.63+.7, null, { still: 1 })])
S(185.31, 'room:e', 'fade', [A('thu', 700, 'mid > soft chest'), T('mirror', 1290, 310, 145, 185.31, null, -0.9)])
S(193.71, 'dock:k', 'push', [A('thu', 780, '0 worry down'), I('key', 1420, 300, 1.8, 193.71)])
S(207.25, 'dusk', 'fade', [I('sprout', 660, 420, 2.2, 207.25), I('heart', 1260, 420, 2.2, 209.37)])

S(215.03, 'cream', 'arch@960,460', [cards([[215.63, 'mirror', '#f6e3dc'], [220.79, 'star', '#e3efe0'], [223.31, 'compass', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(225.01, 'dusk', 'fade', [I('clock', 660, 420, 2.2, 225.01), I('eye', 1260, 420, 2.2, 228.74)])
S(239.85, 'office:n', 'push', [A('vu', 790, '> smile down'), A('lan', 1110, '< talk'), I('talk', 1500, 290, 1.4, 239.85)])
S(248.67, 'clinic:n', 'fade', [A('bacsi2', 560, 'tb > calm'), A('son', 1360, 'tb < calm talk'), TB(), I('handsh', 960, 640, 1.2, 248.67)])

S(261.65, 'stage', 'arch@960,460', [A('vu', 790, '> happy down'), A('thu', 1110, '< smile down'), T('music', 1450, 300, 120, 261.65)])
S(273.33, 'street:k', 'fade', [A('vu', 600, '> asks open'), A('thu', 860, '> calm down'), A('ngoc', 1180, '< calm down'), T('car', 960, 205, 105, 273.33)])
S(283.85, 'room:e', 'push', [A('thu', 700, 'mid > calm down'), T([[283.85, 'heart'], [289.09, 'handsh']], 1290, 310, 145, 283.85, null, -0.9)])
S(294.49, 'cafe:n', 'fade', [A('gioi', 560, 'tb > flat talk'), A('lan', 1340, 'tb < sad'), TB(), T('bolt', 960, 230, 115, 294.49, null, -0.7)])
S(301.65, 'dusk', 'push', [I('tag', 660, 420, 2.2, 301.65), I('eye', 1260, 420, 2.2, 306.39), I('no', 1370, 519, 0.88, 306.39+.7, null, { still: 1 })])
S(309.37, 'dusk', 'fade', [I('handsh', 660, 420, 2.2, 309.37), I('shirt', 1260, 420, 2.2, 314.87), I('no', 1370, 519, 0.88, 314.87+.7, null, { still: 1 })])

S(320.27, 'dusk', 'arch@960,460', [T('scale', 660, 420, 140, 320.27), I('star', 1260, 420, 2.2, 323.58)])
S(332.05, 'cafe:e', 'fade', [A('vu', 560, 'tb > wry'), A('ngoc', 1340, 'tb < sad'), TB(), T('stop', 960, 230, 115, 332.05, null, -0.7)])
S(345.59, 'cream', 'push', [cards([[345.59, 'star', '#f6e3dc'], [348.01, 'stop', '#e3efe0']], { kind: 'tag', y: 420, s: 2.3, gap: 520 })])

S(352.53, 'room:e', 'arch@960,460', [A('thu', 700, 'mid > soft chest'), T('crown', 1290, 310, 145, 352.53, null, -0.9)])
S(364.17, 'dusk', 'push', [I('medal', 960, 420, 2.6, 364.17)])
S(373.95, 'cream', 'fade', [half(-1, 'den:k', [A('hu', 960, '0 flat hips'), I('man', 1190, 300, 1.4, 373.95)]), half(1, 'dock:e', [A('hu', 960, '0 happy open'), I('star', 1190, 300, 1.4, 380.33)])])
S(384.85, 'cream', 'push', [cards([[385.45, 'handsh', '#f6e3dc'], [389.75, 'talk', '#e3efe0'], [391.47, 'medic', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(399.22, 'rainwin:k', 'fade', [A('thu', 700, 'mid > tired scratch'), T('sand', 1290, 310, 145, 399.22, null, -0.9)])
S(404.87, 'dusk', 'push', [I('sprout', 660, 420, 2.2, 404.87), I('crown', 1260, 420, 2.2, 412.45)])

S(418.35, 'walk:e', 'arch@960,460', [A('lan', 770, '> happy down'), A('phong', 1100, '< happy down'), T('star', 960, 205, 105, 418.35)])
S(433.35, 'lake:n', 'push', [A('lan', 820, '> laugh'), A('phong', 1100, '< laugh'), I('photo', 1450, 300, 1.8, 433.35)])
S(440.03, 'dusk', 'fade', [I('crown', 660, 420, 2.2, 440.03), I('no', 770, 519, 0.88, 440.03+.7, null, { still: 1 }), I('handsh', 1260, 420, 2.2, 445.09)])

S(450.35, 'dusk', 'arch@960,460', [T('spiral', 660, 420, 140, 450.35), I('eye', 1260, 420, 2.2, 458.12)])
S(460.33, 'cream', 'fade', [balance(960, 520, 1.05, [[460.33, 0], [465.41, .16]], [[462.45, 'leaf']], [[465.41, 'q']])])
S(472.41, 'dusk', 'push', [I('bolt', 660, 420, 2.2, 472.41), I('shield', 1260, 420, 2.2, 473.94)])

S(480.31, 'stage', 'arch@960,460', [A('vu', 790, '> smile down'), A('thu', 1110, '< smile chest'), T('music', 1450, 300, 120, 480.31)])
S(484.07, 'street:k', 'push', [A('vu', 770, '> smile wave'), A('thu', 1100, '< tired down'), T('bed', 960, 205, 105, 488.36)])
S(493.99, 'street:k', 'fade', [A('thu', 960, '0 wow down'), T('star', 1330, 300, 130, 493.99)])
S(503.73, 'dusk', 'push', [I('star', 660, 420, 2.2, 503.73), I('bolt', 1260, 420, 2.2, 506.41)])
S(509.55, 'cream', 'fade', [half(-1, 'night:k', [A('vu', 960, '0 happy open'), I('star', 1190, 300, 1.4, 509.55)]), half(1, 'room:k', [A('thu', 960, '0 worry phone'), I('q', 1190, 300, 1.4, 513.42)])])
S(518.03, 'dusk', 'push', [I('bolt', 660, 420, 2.2, 518.03), I('heart', 1260, 420, 2.2, 523.14), I('no', 1370, 519, 0.88, 523.14+.7, null, { still: 1 })])

S(525.27, 'cafe:k', 'arch@960,460', [A('thu', 560, 'tb > worry talk'), A('ngoc', 1340, 'tb < calm'), TB(), T('clock', 960, 230, 115, 525.27, null, -0.7)])
S(538.49, 'class:e', 'push', [A('ngoc', 380, '> laugh'), A('thu', 1500, '< laugh'), I('shoe', 890, 270, 1.5, 538.49)])
S(543.01, 'cream', 'fade', [panels([[543.01, 'class:n', [A('thu', 960, '0 smile write +book')]], [543.01, 'stage', [A('thu', 960, '0 happy down')]], [546.79, 'street:e', [A('thu', 960, '0 laugh')]]])])
S(553.89, 'den:e', 'push', [A('phong', 780, '> laugh'), A('lan', 1130, '< laugh'), I('heart', 680, 175, 1.5, 553.89)])
S(560.07, 'dusk', 'fade', [I('shield', 660, 420, 2.2, 560.07), I('talk', 1260, 420, 2.2, 564.37)])
S(568.09, 'cream', 'push', [cards([[568.69, 'train', '#f6e3dc'], [571.10, 'talk', '#e3efe0'], [572.45, 'sun', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(576.35, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 576.35), I('broken', 1260, 420, 2.2, 580.27)])

S(586.89, 'class:e', 'arch@960,460', [A('thu', 380, '> wry down'), A('ngoc', 1500, '< smile down'), T('music', 890, 285, 100, 586.89)])
S(594.77, 'dock:e', 'fade', [A('thu', 780, '0 happy down'), I('key', 1420, 300, 1.8, 594.77)])
S(603.03, 'room:e', 'push', [A('thu', 700, 'mid > soft down'), T([[603.03, 'photo'], [609.22, 'door']], 1290, 310, 145, 603.03, null, -0.9)])

S(613.03, 'cafe:e', 'arch@960,460', [A('thu', 560, 'tb > happy talk'), A('nam', 1340, 'tb < shy'), TB(), T('heart', 960, 230, 115, 613.03, null, -0.7)])
S(624.75, 'cream', 'push', [panels([[624.75, 'dock:e', [A('thu', 840, '> soft down'), A('nam', 1090, '< soft down')]], [627.62, 'kitchen:e', [A('thu', 840, '> happy down'), A('nam', 1090, '< happy open')]]])])
S(635.67, 'dusk', 'fade', [T('scale', 660, 420, 140, 635.67), I('calendar', 1260, 420, 2.2, 640.86), I('no', 1370, 519, 0.88, 640.86+.7, null, { still: 1 })])

S(648.81, 'cafe:n', 'arch@960,460', [A('my', 560, 'tb > worry'), A('duy', 1340, 'tb < smile'), TB(), T('q', 960, 230, 115, 648.81, null, -0.7)])
S(659.69, 'cream', 'fade', [half(-1, 'walk:e', [A('my', 850, '> smile down'), A('duy', 1090, '< smile chest'), I('sprout', 960, 210, 1.4, 659.69)]), half(1, 'cafe:n', [A('co', 760, 'tb > calm'), A('gioi', 1160, 'tb < calm'), TB(), I('q', 960, 210, 1.4, 664.39)])])
S(671.11, 'cream', 'push', [cards([[671.11, 'star', C.sky], [672.92, 'music', '#fff1cf'], [675.46, 'mask', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 }), I('no', 1495, 530, 1, 675.46+.7, null, { still: 1 })])
S(685.93, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 685.93), I('handsh', 1260, 420, 2.2, 691.03)])
S(693.35, 'street:n', 'push', [A('co', 770, '> happy open'), A('gioi', 1100, '< soft chest'), T('crown', 960, 205, 105, 693.35)])
S(702.49, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 702.49), I('no', 770, 519, 0.88, 702.49+.7, null, { still: 1 }), I('medal', 1260, 420, 2.2, 711.25), I('no', 1370, 519, 0.88, 711.25+.7, null, { still: 1 })])

S(714.31, 'stage', 'arch@960,460', [A('thu', 960, '0 happy down'), T('music', 1450, 300, 120, 714.31)])
S(722.63, 'dock:e', 'fade', [A('thu', 780, '0 soft chest'), I('gift', 1420, 300, 1.8, 722.63)])
S(735.59, 'dusk', 'push', [I('door', 960, 420, 2.6, 735.59)])
S(740.99, 'sill:e', 'fade', [I('door', 780, 400, 2.1, 740.99), I('sun', 1160, 400, 2.1, 744.17)])

})
