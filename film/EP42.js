/* EP42 · Tại sao có người luôn muốn có nhiều phương án tình cảm? Phương (le), người đang hẹn (duy), người hay so sánh (hu), người ít nói (nam3), người chạy bộ (ban) */
phim('EP42', 700, () => {

S(0.00, 'cream', 'arch@960,460', [panels([[0.00, 'stall:n', [A('co4', 840, '> smile hips'), A('nam', 1090, '< smile chest')]], [4.19, 'walk:n', [A('ly', 840, '> smile down'), A('vu', 1090, '< smile hips')]]])])
S(7.13, 'street:n', 'fade', [A('le', 640, 'mid phone > calm'), chatI(1310, 440, .92, [[7.13, 0, 'man', 150], [11.13, 0, 'man', 150]])])
S(14.21, 'room:e', 'push', [A('le', 700, 'mid > think phone'), T('star', 1290, 310, 145, 17.79, null, -0.9)])
S(26.59, 'cafe:n', 'fade', [A('lan', 560, 'tb > smile'), A('phong', 1340, 'tb < smile'), TB(), T('phone', 960, 230, 115, 26.59, null, -0.7)])
S(32.19, 'dusk', 'push', [I('sign', 660, 420, 2.2, 32.19), I('handsh', 1260, 420, 2.2, 37.33)])

S(40.77, 'class:n', 'arch@960,460', [A('nhan', 380, '> talk write +book'), I('phone', 890, 270, 1.5, 40.77), I('stop', 1110, 270, 1.5, 46.50)])
S(50.91, 'dusk', 'push', [T('scale', 960, 420, 166, 50.91)])
S(63.85, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 63.85), I('sign', 1260, 420, 2.2, 69.99)])

S(75.27, 'street:e', 'arch@960,460', [A('le', 960, '0 calm chin'), T('calendar', 1330, 300, 130, 75.27)])
S(83.35, 'cafe:e', 'fade', [A('duy', 560, 'tb > smile talk'), A('le', 1340, 'tb < worry'), TB(), T('sign', 960, 230, 115, 83.35, null, -0.7)])
S(99.75, 'street:n', 'push', [A('le', 640, 'mid phone > smile'), chatI(1310, 440, .92, [[99.75, 0, 'man', 150], [104.39, 1, 'talk', 150]])])
S(113.63, 'room:k', 'fade', [A('le', 700, 'mid > tired phone'), T('spiral', 1290, 310, 145, 113.63, null, -0.9)])
S(118.95, 'room:k', 'push', [A('le', 640, 'mid phone > flat'), chatI(1310, 440, .92, [[118.95, 0, 'dots', 150], [123.09, 0, 'star', 150]])])
S(128.59, 'room:k', 'fade', [A('le', 700, 'mid > think phone'), T('eye', 1290, 310, 145, 128.59, null, -0.9)])

S(134.19, 'dusk', 'arch@960,460', [I('idcard', 660, 420, 2.2, 134.19), I('talk', 1260, 420, 2.2, 138.76)])
S(147.09, 'cafe:e', 'fade', [A('nam', 560, 'tb > happy talk'), A('le', 1340, 'tb < laugh'), TB(), T('star', 960, 230, 115, 147.09, null, -0.7)])
S(151.94, 'class:n', 'push', [A('nhan', 380, '> calm write +book'), I('idcard', 890, 270, 1.5, 151.94), I('talk', 1110, 270, 1.5, 161.97)])
S(164.47, 'dusk', 'fade', [I('door', 660, 420, 2.2, 164.47), I('heart', 1260, 420, 2.2, 171.67)])
S(179.17, 'cream', 'push', [cards([[180.35, 'laptop', '#f6e3dc'], [181.92, 'palette', '#e3efe0'], [184.22, 'q', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])

S(193.67, 'dusk', 'arch@960,460', [I('tag', 660, 420, 2.2, 193.67), I('handsh', 1260, 420, 2.2, 197.12)])
S(208.25, 'cafe:e', 'push', [A('le', 560, 'tb > asks'), A('duy', 1340, 'tb < think'), TB(), T('q', 960, 230, 115, 208.25, null, -0.7)])
S(222.23, 'dusk', 'fade', [I('people', 660, 420, 2.2, 222.23), I('mask', 1260, 420, 2.2, 228.25)])
S(230.24, 'cream', 'push', [cards([[230.84, 'heart', '#f6e3dc'], [232.91, 'medic', '#e3efe0'], [234.03, 'sign', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(237.85, 'dusk', 'fade', [I('phone', 660, 420, 2.2, 237.85), I('no', 770, 519, 0.88, 237.85+.7, null, { still: 1 }), I('people', 1260, 420, 2.2, 247.61)])

S(249.79, 'street:e', 'arch@960,460', [A('le', 960, '0 think chin'), T('star', 1330, 300, 130, 249.79)])
S(256.87, 'cafe:e', 'fade', [A('nam3', 560, 'tb > smile talk'), A('le', 1340, 'tb < think'), TB(), T('laptop', 960, 230, 115, 263.18, null, -0.7)])
S(266.87, 'dock:e', 'push', [A('le', 780, '0 calm hips'), I('shield', 1420, 300, 1.8, 266.87)])
S(272.59, 'room:k', 'fade', [A('le', 700, 'mid > tired phone'), T([[272.59, 'q'], [277.53, 'book']], 1290, 310, 145, 272.59, null, -0.9)])
S(281.53, 'cream', 'push', [balance(960, 520, 1.05, [[281.53, 0], [286.53, .16]], [[284.27, 'puzzle']], [[286.53, 'scale']])])
S(290.81, 'cream', 'fade', [cards([[291.41, 'shoe', '#fff1cf'], [296.73, 'sign', '#f6e3dc']], { y: 420, s: 2.3, gap: 520 })])

S(305.63, 'cafe:e', 'arch@960,460', [A('hu', 560, 'tb > smile talk'), A('le', 1340, 'tb < worry'), TB(), T('people', 960, 230, 115, 305.63, null, -0.7)])
S(314.51, 'cafe:k', 'fade', [A('le', 560, 'tb > wry talk'), A('hu', 1340, 'tb < flat'), TB(), T('medal', 960, 230, 115, 314.51, null, -0.7)])
S(327.89, 'dusk', 'push', [I('clock', 660, 420, 2.2, 327.89), I('medal', 1260, 420, 2.2, 332.66)])
S(340.91, 'dusk', 'fade', [I('talk', 660, 420, 2.2, 340.91), I('bolt', 1260, 420, 2.2, 344.43)])
S(351.49, 'dusk', 'push', [I('eye', 960, 420, 2.6, 351.49)])

S(356.49, 'room:e', 'arch@960,460', [A('le', 700, 'mid > think chin'), T('crown', 1290, 310, 145, 356.49, null, -0.9)])
S(369.87, 'dusk', 'push', [I('hand', 660, 420, 2.2, 369.87), I('star', 1260, 420, 2.2, 374.85)])
S(383.55, 'dusk', 'fade', [I('stop', 960, 420, 2.6, 383.55)])
S(390.67, 'cream', 'push', [panels([[390.67, 'lake:n', [A('co', 960, '0 calm phone')]], [395.67, 'office:k', [A('ban', 960, '0 tired +laptop')]], [398.45, 'cafe:n', [A('co5', 960, '0 smile chest')]]])])
S(401.85, 'dock:e', 'fade', [A('le', 790, '> soft down'), A('nam3', 1110, '< soft down'), I('eye', 960, 220, 1.6, 401.85)])

S(412.45, 'cafe:n', 'arch@960,460', [A('le', 560, 'tb > calm talk'), A('duy', 1340, 'tb < calm'), TB(), T('compass', 960, 230, 115, 412.45, null, -0.7)])
S(422.39, 'room:k', 'fade', [A('le', 700, 'mid > flat phone'), T('woman', 1290, 310, 145, 422.39, null, -0.9)])

S(435.79, 'room:e', 'arch@960,460', [A('le', 700, 'mid > smile phone'), T('star', 1290, 310, 145, 435.79, null, -0.9)])
S(447.75, 'dusk', 'fade', [I('tag', 660, 420, 2.2, 447.75), I('no', 770, 519, 0.88, 447.75+.7, null, { still: 1 }), I('sun', 1260, 420, 2.2, 450.93)])
S(455.45, 'room:k', 'push', [A('le', 640, 'mid phone > worry'), chatI(1310, 440, .92, [[455.45, 0, 'heart', 150], [459.31, 1, 'dots', 150]])])
S(464.01, 'cafe:n', 'fade', [A('vu', 560, 'tb > calm talk'), A('lan', 1340, 'tb < calm'), TB(), T('talk', 960, 230, 115, 470.23, null, -0.7)])
S(475.49, 'dusk', 'push', [I('chat', 660, 420, 2.2, 475.49), I('no', 770, 519, 0.88, 475.49+.7, null, { still: 1 }), I('eye', 1260, 420, 2.2, 478.98)])
S(489.71, 'street:e', 'fade', [A('le', 960, '0 worry down'), T('star', 1330, 300, 130, 489.71)])
S(496.29, 'dusk', 'push', [I('sand', 660, 420, 2.2, 496.29), T('scale', 1260, 420, 140, 500.79)])
S(506.35, 'dusk', 'fade', [I('shield', 660, 420, 2.2, 506.35), I('clock', 1260, 420, 2.2, 511.33)])

S(516.59, 'room:e', 'arch@960,460', [A('le', 700, 'mid > calm chin'), T('clock', 1290, 310, 145, 516.59, null, -0.9)])
S(525.73, 'room:e', 'fade', [A('le', 640, 'mid phone > calm'), chatI(1310, 440, .92, [[525.73, 0, 'dots', 150], [530.47, 1, 'hand', 150]])])
S(535.47, 'cafe:n', 'push', [A('le', 560, 'tb > asks'), A('ban', 1340, 'tb < smile'), TB(), T('book', 960, 230, 115, 535.47, null, -0.7)])
S(543.15, 'cream', 'fade', [cards([[543.75, 'house', '#fff1cf'], [549.92, 'money', '#f6e3dc'], [552.53, 'lock', '#e3efe0']], { y: 420, s: 2.1, gap: 430 }), I('no', 635, 530, 1, 547.37+.7, null, { still: 1 }), I('no', 1065, 530, 1, 549.92+.7, null, { still: 1 })])

S(556.27, 'cafe:e', 'arch@960,460', [A('ban', 560, 'tb > smile'), A('le', 1340, 'tb < smile'), TB(), T('coffee', 960, 230, 115, 556.27, null, -0.7)])
S(565.89, 'cafe:e', 'fade', [A('le', 560, 'tb > happy talk'), A('ban', 1340, 'tb < laugh'), TB(), T('laptop', 960, 230, 115, 565.89, null, -0.7)])
S(572.15, 'cafe:e', 'push', [A('ban', 560, 'tb > wry talk'), A('le', 1340, 'tb < smile'), TB(), T('medal', 960, 230, 115, 575.97, null, -0.7)])
S(582.48, 'street:k', 'fade', [A('ban', 770, '> smile wave'), A('le', 1100, '< smile hips'), T('calendar', 960, 205, 105, 582.48)])
S(592.25, 'cream', 'push', [cards([[592.85, 'clock', '#f6e3dc'], [596.18, 'eye', '#e3efe0'], [599.30, 'heart', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(602.59, 'dusk', 'fade', [I('sprout', 660, 420, 2.2, 602.59), I('heart', 1260, 420, 2.2, 606.89), I('no', 1370, 519, 0.88, 606.89+.7, null, { still: 1 })])
S(611.71, 'walk:n', 'push', [A('le', 770, '> smile down'), A('ban', 1100, '< smile hips'), T('leaf', 960, 205, 105, 611.71)])

S(617.85, 'den:e', 'arch@960,460', [sofa(960, 640), A('le', 840, 'seat > calm talk'), A('ban', 1080, 'seat < calm'), T('handsh', 1430, 260, 110, 617.85)])
S(629.85, 'cream', 'push', [cards([[629.85, 'handsh', '#f6e3dc'], [631.61, 'key', '#e3efe0'], [633.19, 'talk', C.sky]], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(636.67, 'kitchen:e', 'fade', [A('ban', 560, 'tb > happy'), A('le', 1340, 'tb < happy'), TB(), T([[636.67, 'pot'], [641.21, 'scale']], 960, 230, 115, 636.67, null, -0.7)])

S(646.74, 'street:n', 'arch@960,460', [A('le', 960, '0 calm chin'), T('clock', 1330, 300, 130, 646.74)])
S(654.35, 'dock:e', 'fade', [A('le', 790, '> smile hips'), A('ban', 1110, '< smile chest'), I('phone', 960, 220, 1.6, 654.35), I('no', 1040, 292, 0.64, 654.35+.7, null, { still: 1 })])
S(662.19, 'dusk', 'push', [I('stop', 660, 420, 2.2, 662.19), I('shield', 1260, 420, 2.2, 666.54)])
S(672.01, 'street:e', 'fade', [A('le', 960, '0 calm down'), T('people', 1330, 300, 130, 672.01)])
S(681.11, 'cream', 'push', [cards([[681.11, 'talk', C.sky], [683.21, 'handsh', '#fff1cf'], [686.37, 'heart', '#f6e3dc']], { kind: 'tag', y: 420, s: 2.1, gap: 430 })])
S(694.99, 'sill:e', 'fade', [I('puzzle', 780, 400, 2.1, 694.99), I('heart', 1160, 400, 2.1, 697.48)])

})
