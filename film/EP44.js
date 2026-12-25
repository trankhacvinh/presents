/* EP44 · Nhan sắc, tiền bạc, địa vị và thị trường hẹn hò. Linh (an), em họ (nam), người gia đình thích (gioi), người đang tìm hiểu (phong), dì (bama), bạn (co4) */
phim('EP44', 742, () => {

S(0, 'den:e', 'arch@960,460', [A('bo', 600, '> smile chest'), A('me', 860, '> smile chest'), A('an', 1180, '< wry down'), I('family', 680, 175, 1.5, 0.00)])
S(2.97, 'cream', 'fade', [cards([[3.57, 'calendar', '#fff1cf'], [6.55, 'money', '#f6e3dc'], [7.93, 'heart', '#e3efe0'], [9.71, 'ring', C.sky]], { y: 420, s: 1.9, gap: 360 })])
S(15.21, 'dusk', 'push', [I('sprout', 660, 420, 2.2, 15.21), I('tag', 1260, 420, 2.2, 17.49)])
S(27.47, 'cream', 'fade', [cards([[27.47, 'mirror', '#e3efe0'], [28.25, 'money', C.sky], [29.03, 'laptop', '#fff1cf'], [30.98, 'crown', '#f6e3dc']], { y: 420, s: 1.9, gap: 360 })])

S(41.19, 'class:n', 'arch@960,460', [A('nhan', 380, '> talk write +book'), I('chat', 890, 270, 1.5, 41.19), I('people', 1110, 270, 1.5, 48.51)])
S(55.65, 'cream', 'fade', [cards([[56.25, 'star', '#fff1cf'], [61.40, 'handsh', '#f6e3dc'], [63.10, 'ring', '#e3efe0']], { y: 420, s: 2.1, gap: 430 }), I('no', 635, 530, 1, 59.99+.7, null, { still: 1 }), I('no', 1065, 530, 1, 61.40+.7, null, { still: 1 }), I('no', 1495, 530, 1, 63.10+.7, null, { still: 1 })])
S(70.39, 'dusk', 'push', [I('mirror', 660, 420, 2.2, 70.39), I('coin', 1260, 420, 2.2, 73.60)])
S(85.35, 'cafe:n', 'fade', [A('lan', 560, 'tb > calm talk'), A('phong', 1340, 'tb < calm'), TB(), T('bill', 960, 230, 115, 85.35, null, -0.7)])

S(99.65, 'class:n', 'arch@960,460', [A('nhan', 380, '> calm write +book'), I('paper', 890, 270, 1.5, 99.65), I('heart', 1110, 270, 1.5, 106.98), I('no', 1185, 337, 0.6, 106.98+.7, null, { still: 1 })])
S(111.29, 'dusk', 'fade', [T('scale', 960, 420, 166, 111.29)])
S(125.47, 'cafe:e', 'push', [A('my', 560, 'tb > laugh'), A('vu', 1340, 'tb < laugh'), TB(), T('paper', 960, 230, 115, 125.47, null, -0.7)])

S(132.51, 'street:n', 'arch@960,460', [A('an', 960, '0 think phone'), T('crown', 1330, 300, 130, 132.51)])
S(137.13, 'room:k', 'push', [A('an', 640, 'mid phone > think'), chatI(1310, 440, .92, [[137.13, 0, 'photo', 150], [142.03, 0, 'train', 150]])])
S(148.09, 'cream', 'fade', [balance(960, 520, 1.05, [[148.09, 0], [150.93, .16]], [[149.36, 'house']], [[150.93, 'photo']])])

S(157.09, 'office:n', 'arch@960,460', [A('an', 960, '0 calm +laptop'), I('laptop', 1270, 270, 1.4, 157.09)])
S(169.05, 'street:e', 'fade', [A('an', 960, '0 think chin'), T('money', 1330, 300, 130, 169.05)])

S(182.57, 'cafe:e', 'arch@960,460', [A('gioi', 560, 'tb > smile'), A('an', 1340, 'tb < smile'), TB(), T('heart', 960, 230, 115, 182.57, null, -0.7)])
S(194.55, 'cafe:e', 'fade', [A('an', 560, 'tb > talk'), A('gioi', 1340, 'tb < flat'), TB(), T('laptop', 960, 230, 115, 194.55, null, -0.7)])
S(208.43, 'dusk', 'push', [I('family', 660, 420, 2.2, 208.43), I('sign', 1260, 420, 2.2, 212.11)])
S(214.95, 'den:e', 'fade', [A('bo', 600, '> smile talk'), A('me', 860, '> smile down'), A('an', 1180, '< wry down'), I('puzzle', 680, 175, 1.5, 214.95), I('no', 755, 242, 0.6, 214.95+.7, null, { still: 1 })])

S(224.59, 'room:k', 'arch@960,460', [A('an', 700, 'mid > think chin'), T('money', 1290, 310, 145, 224.59, null, -0.9)])
S(234.37, 'cream', 'fade', [cards([[234.37, 'handsh', '#fff1cf'], [236.29, 'bill', C.sky], [237.63, 'umbrella', '#e3efe0']], { y: 420, s: 2.1, gap: 430 })])
S(240.68, 'dusk', 'push', [I('check', 660, 420, 2.2, 240.68), I('star', 1260, 420, 2.2, 244.38), I('no', 1370, 519, 0.88, 244.38+.7, null, { still: 1 })])
S(252.39, 'dusk', 'fade', [I('medal', 960, 420, 2.6, 252.39), I('no', 1090, 537, 1.04, 252.39+.7, null, { still: 1 })])
S(256.11, 'cream', 'push', [half(-1, 'office:n', [A('gioi', 960, '0 calm chin'), I('coin', 1190, 300, 1.4, 256.11)]), half(1, 'stall:n', [A('son', 960, '0 smile chest'), I('coin', 1190, 300, 1.4, 260.33)])])
S(267.47, 'dusk', 'fade', [I('handsh', 960, 420, 2.6, 267.47)])
S(274.25, 'cream', 'push', [half(-1, 'den:n', [A('co5', 960, '0 smile +baby'), I('house', 1190, 300, 1.4, 274.25)]), half(1, 'office:n', [A('ly', 960, '0 smile +laptop'), I('sprout', 1190, 300, 1.4, 280.51)])])
S(282.35, 'cream', 'fade', [cards([[282.35, 'key', '#e3efe0'], [286.30, 'coin', C.sky], [287.41, 'scale', '#fff1cf']], { y: 420, s: 2.1, gap: 430 })])
S(289.47, 'dusk', 'push', [I('coin', 960, 420, 2.6, 289.47)])

S(297.39, 'street:n', 'arch@960,460', [A('an', 960, '0 smile hips'), T('eye', 1330, 300, 130, 297.39)])
S(311.57, 'cafe:n', 'push', [A('an', 560, 'tb > happy talk'), A('co4', 1340, 'tb < wry'), TB(), T('q', 960, 230, 115, 311.57, null, -0.7)])
S(322.53, 'dusk', 'fade', [I('medal', 660, 420, 2.2, 322.53), I('star', 1260, 420, 2.2, 326.47), I('no', 1370, 519, 0.88, 326.47+.7, null, { still: 1 })])

S(331.59, 'dock:e', 'arch@960,460', [A('an', 780, '0 calm hips'), I('sign', 1420, 300, 1.8, 331.59)])
S(340.95, 'cream', 'fade', [cards([[341.55, 'bed', '#fff1cf'], [345.01, 'sun', '#f6e3dc'], [346.61, 'talk', '#e3efe0']], { y: 420, s: 2.1, gap: 430 })])
S(355.77, 'dusk', 'push', [I('sprout', 960, 420, 2.6, 355.77)])
S(368.15, 'cream', 'fade', [cards([[368.15, 'man', '#e3efe0'], [370.67, 'book', C.sky], [372.54, 'family', '#fff1cf']], { y: 420, s: 2.1, gap: 430 })])
S(376.93, 'dusk', 'push', [I('broken', 660, 420, 2.2, 376.93), I('medal', 1260, 420, 2.2, 382.09), I('no', 1370, 519, 0.88, 382.09+.7, null, { still: 1 })])

S(383.89, 'street:n', 'arch@960,460', [A('ly', 960, '0 worry scratch'), T('calendar', 1330, 300, 130, 383.89)])
S(387.45, 'dusk', 'push', [I('tag', 660, 420, 2.2, 387.45), I('no', 770, 519, 0.88, 387.45+.7, null, { still: 1 }), I('clock', 1260, 420, 2.2, 394.14)])
S(401.21, 'dusk', 'fade', [I('calendar', 660, 420, 2.2, 401.21), I('medic', 1260, 420, 2.2, 406.68)])
S(412.55, 'dusk', 'push', [I('ring', 960, 420, 2.6, 412.55), I('no', 1090, 537, 1.04, 412.55+.7, null, { still: 1 })])
S(418.35, 'stall:n', 'fade', [A('bama', 760, '> talk'), A('an', 1080, '< smile down'), I('calendar', 960, 210, 1.4, 418.35)])
S(429.03, 'walk:e', 'push', [A('bama', 770, '> soft talk'), A('an', 1100, '< calm hips'), T('photo', 960, 205, 105, 429.03)])
S(440.55, 'dock:e', 'fade', [A('an', 780, '0 calm down'), I('medic', 1230, 300, 1.8, 440.55), I('key', 1500, 300, 1.8, 447.03)])

S(449.57, 'room:k', 'arch@960,460', [A('an', 700, 'mid > worry scratch'), T('family', 1290, 310, 145, 449.57, null, -0.9)])
S(463.63, 'cream', 'fade', [cards([[464.23, 'money', '#fff1cf'], [466.47, 'sign', '#f6e3dc'], [468.98, 'bill', C.sky]], { y: 420, s: 2.1, gap: 430 })])
S(472.31, 'walk:e', 'push', [A('phong', 770, '> happy down'), A('an', 1100, '< laugh'), T('sun', 960, 205, 105, 472.31)])

S(486.75, 'dusk', 'arch@960,460', [I('phone', 660, 420, 2.2, 486.75), I('crown', 1260, 420, 2.2, 490.16)])
S(501.71, 'dusk', 'push', [I('photo', 960, 420, 2.6, 501.71)])
S(513.89, 'cream', 'fade', [panels([[513.89, 'den:k', [A('lan', 840, '> soft give +bowl'), A('phong', 1090, '< tired scratch')]], [514.80, 'kitchen:n', [A('phong', 840, '> smile hips'), A('lan', 1090, '< smile down')]], [516.61, 'den:k', [A('me', 840, '> sad'), A('lan', 1090, '< calm down')]]])])
S(523.63, 'dusk', 'push', [I('photo', 660, 420, 2.2, 523.63), I('q', 1260, 420, 2.2, 526.26)])

S(529.33, 'room:k', 'arch@960,460', [A('an', 640, 'mid phone > sad'), chatI(1310, 440, .92, [[529.33, 0, 'photo', 150], [532.93, 0, 'train', 150]])])
S(542.53, 'office:k', 'push', [A('an', 960, '0 tired +laptop'), I('bed', 1270, 270, 1.4, 542.53, 547.13), I('talk', 1270, 270, 1.4, 547.13)])
S(550.66, 'dusk', 'fade', [I('heart', 660, 420, 2.2, 550.66), I('money', 1260, 420, 2.2, 557.28)])
S(559.33, 'class:n', 'push', [A('nhan', 380, '> talk write +book'), I('photo', 890, 270, 1.5, 559.33), I('couple', 1110, 270, 1.5, 566.88)])

S(573.33, 'stall:e', 'arch@960,460', [A('an', 960, '0 think chin'), I('bag', 960, 210, 1.4, 573.33)])
S(583.03, 'street:e', 'push', [A('an', 960, '0 calm down'), T('cert', 1330, 300, 130, 583.03)])
S(588.47, 'cafe:e', 'fade', [A('phong', 560, 'tb > talk'), A('an', 1340, 'tb < calm talk'), TB(), T('train', 960, 230, 115, 588.47, null, -0.7)])

S(602.07, 'street:m', 'arch@960,460', [A('an', 960, '0 smile chest'), T('paper', 1330, 300, 130, 602.07)])
S(615.59, 'cafe:e', 'fade', [A('an', 560, 'tb > happy talk'), A('phong', 1340, 'tb < asks'), TB(), T('laptop', 960, 230, 115, 615.59, null, -0.7)])
S(628.57, 'dusk', 'push', [I('check', 660, 420, 2.2, 628.57), I('no', 770, 519, 0.88, 628.57+.7, null, { still: 1 }), I('star', 1260, 420, 2.2, 633.38)])
S(635.11, 'dock:e', 'fade', [A('an', 780, '0 calm chin'), I('family', 1420, 300, 1.8, 635.11)])
S(649.73, 'room:m', 'push', [A('an', 700, 'mid > smile chest'), T('key', 1290, 310, 145, 649.73, null, -0.9)])

S(654.09, 'stall:k', 'arch@960,460', [A('an', 760, '> smile chest'), A('phong', 1080, '< smile down'), I('noodle', 960, 210, 1.4, 654.09)])
S(664.67, 'cafe:e', 'push', [A('an', 560, 'tb > talk'), A('phong', 1340, 'tb < smile'), TB(), T([[664.67, 'sign'], [667.82, 'book']], 960, 230, 115, 664.67, null, -0.7)])
S(673.95, 'street:k', 'fade', [A('an', 770, '> happy down'), A('phong', 1100, '< smile hips'), T('q', 960, 205, 105, 673.95)])
S(687.03, 'dusk', 'push', [I('ring', 960, 420, 2.6, 687.03), I('no', 1090, 537, 1.04, 687.03+.7, null, { still: 1 })])
S(693.43, 'dusk', 'fade', [I('sprout', 660, 420, 2.2, 693.43), I('paper', 1260, 420, 2.2, 701.03), I('no', 1370, 519, 0.88, 701.03+.7, null, { still: 1 })])
S(703.79, 'dock:e', 'push', [A('an', 780, '0 soft down'), I('compass', 1420, 300, 1.8, 703.79)])
S(709.75, 'dusk', 'fade', [I('sun', 660, 420, 2.2, 709.75), I('medal', 1260, 420, 2.2, 715.02), I('no', 1370, 519, 0.88, 715.02+.7, null, { still: 1 })])

S(718.89, 'street:e', 'arch@960,460', [A('my', 960, '0 calm hips'), T('heart', 1330, 300, 130, 718.89)])
S(732.59, 'sill:e', 'fade', [I('puzzle', 780, 400, 2.1, 732.59), I('tag', 1160, 400, 2.1, 737.74), I('no', 1265, 495, .84, 737.74+.7, null, { still: 1 })])

})
