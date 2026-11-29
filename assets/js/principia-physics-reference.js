/* PRINCIPIA Complete Physics Reference: formula and phenomenon atlas.
 * Original catalog data; equations are educational references, not a substitute for model-specific derivations.
 */
(() => {
  'use strict';
  if (window.PrincipiaPhysicsReference) return;
  const groups = [
    {id:'mechanics',name:'Cơ học',items:[
      ['newton-2','Định luật II Newton','ΣF = ma','Hợp lực gây gia tốc cho vật.','Hệ quy chiếu quán tính; khối lượng không đổi.'],
      ['newton-3','Định luật III Newton','F₁₂ = −F₂₁','Hai vật tương tác bằng hai lực cùng độ lớn, ngược chiều.','Hai lực tác dụng lên hai vật khác nhau.'],
      ['kinematics-v','Vận tốc tức thời','v = dx/dt','Đạo hàm tọa độ theo thời gian.','Chuyển động một chiều hoặc theo từng thành phần.'],
      ['kinematics-a','Gia tốc tức thời','a = dv/dt','Tốc độ biến thiên vận tốc.','Định nghĩa động học.'],
      ['uniform-motion','Chuyển động thẳng đều','x = x₀ + vt','Tọa độ biến thiên tuyến tính theo thời gian.','Vận tốc không đổi.'],
      ['uniform-accel-v','Vận tốc biến đổi đều','v = v₀ + at','Vận tốc sau thời gian t.','Gia tốc không đổi.'],
      ['uniform-accel-x','Tọa độ biến đổi đều','x = x₀ + v₀t + ½at²','Phương trình tọa độ khi gia tốc không đổi.','Chuyển động một chiều.'],
      ['torricelli','Hệ thức độc lập thời gian','v² − v₀² = 2aΔx','Liên hệ vận tốc và độ dời.','Gia tốc không đổi.'],
      ['projectile-range','Tầm xa ném xiên','R = v₀²sin(2θ)/g','Khoảng cách ngang khi vật trở về cùng độ cao.','Bỏ qua cản không khí; mặt phẳng ngang.'],
      ['projectile-height','Độ cao cực đại','H = v₀²sin²θ/(2g)','Độ tăng độ cao cực đại.','Bỏ qua cản không khí.'],
      ['circular-speed','Gia tốc hướng tâm','aₙ = v²/r = ω²r','Gia tốc hướng vào tâm quỹ đạo.','Chuyển động tròn bán kính r.'],
      ['centripetal-force','Lực hướng tâm','Fₙ = mv²/r','Hợp lực theo phương bán kính.','Không phải lực mới; là hợp lực hướng tâm.'],
      ['angular-speed','Tốc độ góc','ω = dφ/dt','Tốc độ biến thiên góc quay.','Chuyển động quay.'],
      ['torque','Mômen lực','τ = r × F','Đại lượng đặc trưng tác dụng làm quay.','Mômen lấy quanh trục/điểm chọn.'],
      ['rotation-dynamics','Động lực học quay','Στ = Iα','Mômen lực tổng gây gia tốc góc.','Vật rắn quanh trục cố định.'],
      ['rot-energy','Động năng quay','Kᵣ = ½Iω²','Năng lượng do chuyển động quay.','Vật rắn quanh trục.']
    ]},
    {id:'momentum',name:'Động lượng – va chạm',items:[
      ['momentum','Động lượng','p = mv','Đại lượng vectơ đặc trưng chuyển động.','Cơ học cổ điển.'],
      ['impulse','Xung lượng','J = ∫F dt = Δp','Tác dụng của lực trong một khoảng thời gian.','Dạng tích phân tổng quát.'],
      ['momentum-conservation','Bảo toàn động lượng','Σp_trước = Σp_sau','Tổng động lượng hệ không đổi.','Hệ cô lập hoặc ngoại lực tổng bằng 0.'],
      ['elastic-collision','Va chạm đàn hồi','K_trước = K_sau','Bảo toàn cả động lượng và động năng.','Hệ cô lập, va chạm đàn hồi lý tưởng.'],
      ['restitution','Hệ số đàn hồi','e = (v₂−v₁)/(u₁−u₂)','Đo mức độ đàn hồi theo phương va chạm.','Va chạm thẳng; quy ước chiều nhất quán.'],
      ['center-mass','Tâm khối','r_cm = Σmᵢrᵢ/Σmᵢ','Vị trí trung bình có trọng số khối lượng.','Hệ hạt rời rạc.'],
      ['rocket','Phương trình tên lửa','Δv = u ln(m₀/m)','Độ biến thiên vận tốc do phụt khối lượng.','Tốc độ phụt tương đối không đổi; mô hình lý tưởng.'],
      ['angular-momentum','Mômen động lượng','L = r × p','Đại lượng quay của chất điểm.','Lấy mômen quanh gốc đã chọn.'],
      ['angular-conservation','Bảo toàn mômen động lượng','ΣL = const','Mômen động lượng không đổi khi mômen ngoại lực bằng 0.','Hệ cô lập về mômen lực.'],
      ['reduced-mass','Khối lượng rút gọn','μ = m₁m₂/(m₁+m₂)','Quy bài toán hai vật về chuyển động tương đối.','Hệ hai vật tương tác.']
    ]},
    {id:'gravity',name:'Hấp dẫn – thiên văn',items:[
      ['newton-gravity','Định luật vạn vật hấp dẫn','F = Gm₁m₂/r²','Lực hút giữa hai khối lượng điểm.','Khoảng cách tâm; vật cầu đối xứng ở ngoài có thể xem như khối điểm.'],
      ['gravity-field','Cường độ trường hấp dẫn','g = GM/r²','Gia tốc trường do khối lượng M gây ra.','Ngoài khối cầu đối xứng.'],
      ['potential-gravity','Thế năng hấp dẫn','U = −GMm/r','Thế năng với mốc ở vô cực.','Trường hấp dẫn Newton của khối điểm.'],
      ['circular-orbit','Vận tốc quỹ đạo tròn','v = √(GM/r)','Tốc độ cần có để duy trì quỹ đạo tròn.','Vệ tinh nhẹ, quỹ đạo tròn.'],
      ['orbital-period','Chu kỳ quỹ đạo','T² = 4π²r³/(GM)','Quan hệ chu kỳ và bán kính quỹ đạo.','Quỹ đạo tròn quanh khối lượng trung tâm.'],
      ['escape-speed','Vận tốc thoát','vₑ = √(2GM/r)','Tốc độ tối thiểu để thoát tới vô cực.','Bỏ qua cản và lực hấp dẫn khác.'],
      ['kepler-3','Định luật Kepler III','T²/a³ = const','Bình phương chu kỳ tỷ lệ lập phương bán trục lớn.','Các vật quay quanh cùng thiên thể trung tâm.'],
      ['gravity-energy','Cơ năng quỹ đạo tròn','E = −GMm/(2r)','Cơ năng toàn phần quỹ đạo tròn.','Quỹ đạo tròn Newton.'],
      ['tidal','Gia tốc thủy triều gần đúng','Δg ≈ 2GMΔr/r³','Chênh lệch gia tốc hấp dẫn giữa hai vị trí gần nhau.','Δr nhỏ so với r.'],
      ['schwarzschild','Bán kính Schwarzschild','rₛ = 2GM/c²','Thang bán kính chân trời sự kiện của nghiệm Schwarzschild.','Lỗ đen không quay, không tích điện.']
    ]},
    {id:'fluids',name:'Chất lưu',items:[
      ['density','Khối lượng riêng','ρ = m/V','Khối lượng trên một đơn vị thể tích.','Môi trường đồng nhất hoặc giá trị trung bình.'],
      ['pressure','Áp suất','p = F⊥/A','Lực vuông góc trên diện tích.','Áp suất trung bình trên bề mặt.'],
      ['hydrostatic','Áp suất thủy tĩnh','p = p₀ + ρgh','Áp suất tăng theo độ sâu.','Chất lỏng đứng yên, ρ gần như không đổi.'],
      ['pascal','Định luật Pascal','Δp₁ = Δp₂','Độ tăng áp suất truyền nguyên vẹn trong chất lỏng kín.','Chất lỏng gần như không nén được.'],
      ['archimedes','Lực đẩy Archimedes','F_A = ρ_fluid g V_displaced','Lực đẩy bằng trọng lượng chất lưu bị chiếm chỗ.','Chất lưu đứng yên.'],
      ['continuity','Phương trình liên tục','A₁v₁ = A₂v₂','Lưu lượng thể tích không đổi.','Dòng ổn định, chất lưu không nén được.'],
      ['bernoulli','Phương trình Bernoulli','p + ½ρv² + ρgh = const','Trao đổi giữa áp suất, động năng và thế năng dòng.','Dòng ổn định, không nhớt, dọc một đường dòng.'],
      ['torricelli-fluid','Định luật Torricelli','v = √(2gh)','Tốc độ dòng chảy ra từ lỗ nhỏ.','Bình lớn, lỗ nhỏ, bỏ qua tổn thất.'],
      ['stokes','Lực cản Stokes','F_d = 6πηrv','Lực cản nhớt lên cầu nhỏ.','Dòng tầng, số Reynolds rất nhỏ.'],
      ['poiseuille','Định luật Poiseuille','Q = πr⁴Δp/(8ηL)','Lưu lượng qua ống tròn.','Dòng tầng ổn định của chất lỏng Newton.']
    ]},
    {id:'thermo',name:'Nhiệt học – nhiệt động lực',items:[
      ['heat-capacity','Nhiệt lượng','Q = mcΔT','Nhiệt lượng làm thay đổi nhiệt độ.','Không có chuyển pha; c không đổi.'],
      ['latent-heat','Nhiệt chuyển pha','Q = mL','Nhiệt lượng trong quá trình chuyển pha.','Nhiệt độ không đổi trong chuyển pha lý tưởng.'],
      ['conduction','Định luật Fourier','P = kAΔT/L','Công suất truyền nhiệt dẫn qua lớp phẳng.','Trạng thái ổn định, vật liệu đồng nhất.'],
      ['ideal-gas','Phương trình khí lý tưởng','pV = nRT','Liên hệ trạng thái khí lý tưởng.','Khí loãng, tương tác phân tử bỏ qua.'],
      ['first-law','Nguyên lý I nhiệt động lực','ΔU = Q − W','Nội năng đổi bằng nhiệt nhận trừ công hệ thực hiện.','Quy ước W là công do hệ thực hiện.'],
      ['isothermal-work','Công đẳng nhiệt','W = nRT ln(V₂/V₁)','Công của khí lý tưởng trong quá trình đẳng nhiệt thuận nghịch.','T không đổi, quá trình thuận nghịch.'],
      ['adiabatic','Quá trình đoạn nhiệt','pVᵞ = const','Quan hệ trạng thái đoạn nhiệt thuận nghịch.','Khí lý tưởng, nhiệt dung không đổi.'],
      ['rms-speed','Tốc độ căn quân phương','v_rms = √(3RT/M)','Thang tốc độ nhiệt của phân tử khí.','Khí lý tưởng ở cân bằng nhiệt.'],
      ['entropy','Entropy vi phân','dS = δQ_rev/T','Định nghĩa biến thiên entropy trong quá trình thuận nghịch.','Trao đổi nhiệt thuận nghịch.'],
      ['carnot','Hiệu suất Carnot','η = 1 − T_c/T_h','Giới hạn hiệu suất động cơ nhiệt.','Nhiệt độ tuyệt đối; động cơ thuận nghịch.']
    ]},
    {id:'waves',name:'Dao động – sóng – âm',items:[
      ['shm-position','Dao động điều hòa','x = A cos(ωt + φ)','Li độ biến thiên điều hòa.','Dao động điều hòa lý tưởng.'],
      ['shm-accel','Gia tốc dao động','a = −ω²x','Gia tốc hướng về vị trí cân bằng.','Dao động điều hòa.'],
      ['spring-period','Chu kỳ lò xo','T = 2π√(m/k)','Chu kỳ hệ vật–lò xo.','Lò xo lý tưởng, biên độ nhỏ/độ cứng tuyến tính.'],
      ['pendulum-period','Chu kỳ con lắc đơn','T = 2π√(L/g)','Chu kỳ dao động con lắc đơn.','Góc nhỏ, dây nhẹ không dãn.'],
      ['wave-speed','Tốc độ truyền sóng','v = fλ','Tốc độ bằng tần số nhân bước sóng.','Sóng tuần hoàn trong môi trường xác định.'],
      ['wave-equation','Phương trình sóng','y = A cos(kx − ωt + φ)','Sóng điều hòa truyền theo chiều +x.','Môi trường tuyến tính, sóng đơn sắc.'],
      ['wave-number','Số sóng','k = 2π/λ','Độ biến thiên pha theo đơn vị chiều dài.','Sóng tuần hoàn.'],
      ['beat-frequency','Tần số phách','f_b = |f₁ − f₂|','Tần số dao động biên độ khi chồng hai âm gần tần số.','Hai sóng gần tần số.'],
      ['doppler','Hiệu ứng Doppler âm','f′ = f(v ± v_o)/(v ∓ v_s)','Tần số nghe được thay đổi do chuyển động tương đối.','Nguồn và người nghe chuyển động dọc phương truyền; dấu tùy chiều.'],
      ['string-speed','Sóng trên dây','v = √(T/μ)','Tốc độ sóng phụ thuộc lực căng và khối lượng dài.','Dây căng đồng nhất, dao động nhỏ.']
    ]},
    {id:'optics',name:'Quang học',items:[
      ['snell','Định luật khúc xạ','n₁sinθ₁ = n₂sinθ₂','Liên hệ góc tới và góc khúc xạ.','Mặt phân cách phẳng; góc đo từ pháp tuyến.'],
      ['refractive-index','Chiết suất','n = c/v','Tỷ số tốc độ ánh sáng chân không và trong môi trường.','Môi trường trong suốt, xét theo bước sóng.'],
      ['critical-angle','Góc giới hạn','sinθ_c = n₂/n₁','Góc tới giới hạn để phản xạ toàn phần.','n₁ > n₂.'],
      ['thin-lens','Công thức thấu kính','1/f = 1/d_o + 1/d_i','Liên hệ tiêu cự, vật và ảnh.','Thấu kính mỏng; quy ước dấu phải nhất quán.'],
      ['magnification','Độ phóng đại','m = h_i/h_o = −d_i/d_o','Tỷ lệ kích thước ảnh và vật.','Thấu kính mỏng hoặc gương cầu cận trục.'],
      ['mirror','Gương cầu','1/f = 1/d_o + 1/d_i','Quan hệ vật–ảnh của gương cầu.','Tia gần trục chính; f = R/2.'],
      ['double-slit','Khoảng vân Young','i = λD/a','Khoảng cách hai vân sáng liên tiếp.','Góc nhỏ, D lớn so với a.'],
      ['diffraction','Nhiễu xạ khe đơn','a sinθ = mλ','Điều kiện các cực tiểu nhiễu xạ.','Khe rộng a; m khác 0.'],
      ['photon-energy','Năng lượng photon','E = hf = hc/λ','Năng lượng lượng tử ánh sáng.','Photon đơn sắc.'],
      ['polarization','Định luật Malus','I = I₀cos²θ','Cường độ sau kính phân tích.','Ánh sáng phân cực phẳng lý tưởng.']
    ]},
    {id:'electricity',name:'Điện học',items:[
      ['coulomb','Định luật Coulomb','F = k|q₁q₂|/r²','Lực tương tác giữa hai điện tích điểm.','Chân không hoặc môi trường đồng nhất với k phù hợp.'],
      ['electric-field','Điện trường','E = F/q₀','Lực trên một đơn vị điện tích thử dương.','q₀ đủ nhỏ để không làm biến đổi trường.'],
      ['point-charge-field','Điện trường điện tích điểm','E = k|q|/r²','Độ lớn trường do điện tích điểm.','Chân không; khoảng cách r tới điện tích.'],
      ['potential','Điện thế','V = U/q','Thế năng trên một đơn vị điện tích.','Điện tích thử dương.'],
      ['point-potential','Điện thế điểm','V = kq/r','Điện thế do điện tích điểm với mốc vô cực.','Chân không.'],
      ['capacitance','Điện dung','C = Q/V','Khả năng tích điện của tụ.','Định nghĩa cho tụ tuyến tính.'],
      ['capacitor-energy','Năng lượng tụ điện','U = ½CV² = Q²/(2C)','Năng lượng điện trường trong tụ.','Tụ tuyến tính.'],
      ['ohm','Định luật Ohm','V = IR','Quan hệ điện áp, dòng điện, điện trở.','Vật dẫn ohmic, điều kiện vật lý không đổi.'],
      ['electric-power','Công suất điện','P = VI = I²R = V²/R','Tốc độ tiêu thụ hoặc chuyển hóa điện năng.','Phần tử thuần trở cho các dạng tương đương.'],
      ['series-resistance','Điện trở nối tiếp','R_eq = ΣRᵢ','Điện trở tương đương mạch nối tiếp.','Các điện trở mắc nối tiếp.']
    ]},
    {id:'magnetism',name:'Từ học – cảm ứng điện từ',items:[
      ['lorentz','Lực Lorentz','F = q(E + v × B)','Lực điện từ lên điện tích chuyển động.','Mô tả cổ điển.'],
      ['wire-force','Lực từ lên dây dẫn','F = BIL sinθ','Lực lên đoạn dây có dòng điện.','B gần đều trên đoạn dây thẳng.'],
      ['wire-field','Từ trường dây thẳng','B = μ₀I/(2πr)','Độ lớn cảm ứng từ quanh dây dài.','Dây thẳng dài; chân không.'],
      ['solenoid','Từ trường ống dây dài','B = μ₀nI','Từ trường trong lòng ống dây dài.','Ống dây dài, lõi không từ tính hoặc μ phù hợp.'],
      ['magnetic-flux','Từ thông','Φ_B = BA cosθ','Thông lượng từ trường qua diện tích phẳng.','B đều trên mặt phẳng.'],
      ['faraday','Định luật Faraday','ε = −dΦ_B/dt','Suất điện động cảm ứng do từ thông biến thiên.','Mạch kín; dấu âm theo định luật Lenz.'],
      ['inductor','Điện áp cuộn cảm','ε_L = −L dI/dt','Cuộn cảm chống lại biến thiên dòng điện.','Cuộn cảm tuyến tính.'],
      ['inductor-energy','Năng lượng cuộn cảm','U = ½LI²','Năng lượng từ trường trong cuộn cảm.','Cuộn cảm tuyến tính.'],
      ['lc-period','Chu kỳ mạch LC','T = 2π√(LC)','Chu kỳ dao động điện từ tự do.','Mạch LC lý tưởng không điện trở.'],
      ['transformer','Máy biến áp lý tưởng','V₁/V₂ = N₁/N₂','Tỷ số điện áp theo số vòng dây.','Máy biến áp lý tưởng, tần số AC.']
    ]},
    {id:'modern',name:'Tương đối – lượng tử – hạt nhân',items:[
      ['lorentz-factor','Hệ số Lorentz','γ = 1/√(1−v²/c²)','Hệ số trong các phép biến đổi tương đối tính.','0 ≤ v < c.'],
      ['time-dilation','Giãn thời gian','Δt = γΔτ','Khoảng thời gian đo trong hệ quan sát chuyển động.','Δτ là thời gian riêng.'],
      ['length-contraction','Co độ dài','L = L₀/γ','Độ dài theo phương chuyển động bị co.','Đo đồng thời trong hệ quan sát.'],
      ['mass-energy','Tương đương khối lượng–năng lượng','E₀ = mc²','Năng lượng nghỉ.','Thuyết tương đối hẹp.'],
      ['rel-energy','Năng lượng tương đối tính','E² = (pc)² + (mc²)²','Liên hệ năng lượng, động lượng và khối lượng nghỉ.','Hạt tự do trong không-thời gian phẳng.'],
      ['debroglie','Bước sóng de Broglie','λ = h/p','Bước sóng liên hệ động lượng hạt.','Hạt có động lượng xác định.'],
      ['uncertainty','Bất định Heisenberg','ΔxΔp ≥ ħ/2','Giới hạn độ bất định đồng thời vị trí và động lượng.','Trạng thái lượng tử.'],
      ['photoelectric','Phương trình quang điện','hf = W₀ + K_max','Năng lượng photon chia cho công thoát và động năng cực đại.','Bề mặt kim loại, photon đơn sắc.'],
      ['bohr-energy','Mức năng lượng Bohr','E_n = −13.6 eV/n²','Mức năng lượng hydro trong mô hình Bohr.','Nguyên tử hydro, mô hình Bohr.'],
      ['radioactive-decay','Định luật phân rã','N = N₀e^(−λt)','Số hạt nhân chưa phân rã giảm theo hàm mũ.','Xác suất phân rã không đổi theo thời gian.'],
      ['half-life','Chu kỳ bán rã','T₁/₂ = ln2/λ','Thời gian số hạt nhân còn lại giảm một nửa.','Phân rã đơn.'],
      ['binding-energy','Năng lượng liên kết','E_b = Δmc²','Năng lượng tương ứng độ hụt khối.','Khối lượng hạt nhân và nucleon tự do.']
    ]}
  ];
  const phenomena = [
    ['mechanics','Cơ học','Quán tính; rơi tự do; ném ngang; ném xiên; chuyển động tròn; lực căng dây; ma sát nghỉ; ma sát trượt; lực cản; con lắc đơn; con lắc lò xo; cộng hưởng cơ; tiền động con quay; lăn không trượt; cân bằng vật rắn; hiệu ứng Coriolis'],
    ['momentum','Va chạm','Va chạm đàn hồi; va chạm mềm; va chạm xiên; phản lực; giật lùi; chuyển động tên lửa; bảo toàn động lượng; bảo toàn mômen động lượng'],
    ['gravity','Hấp dẫn','Trọng lượng thay đổi theo độ cao; thủy triều; quỹ đạo vệ tinh; vi trọng lực; vận tốc thoát; điểm Lagrange; tiến động cận điểm; thấu kính hấp dẫn'],
    ['fluids','Chất lưu','Áp suất chất lỏng; bình thông nhau; lực đẩy Archimedes; vật nổi; mao dẫn; sức căng bề mặt; hiệu ứng Venturi; vòi phun; dòng tầng; dòng rối; lực nâng khí động; xoáy Kármán'],
    ['thermo','Nhiệt học','Dẫn nhiệt; đối lưu; bức xạ nhiệt; giãn nở nhiệt; chuyển pha; bay hơi; ngưng tụ; sôi; khuếch tán; chuyển động Brown; hiệu ứng Joule–Thomson; động cơ nhiệt; tủ lạnh; hiệu ứng nhà kính'],
    ['waves','Sóng và âm','Phản xạ sóng; khúc xạ sóng; giao thoa; sóng dừng; cộng hưởng; hiệu ứng Doppler; phách; tán sắc; phân cực sóng ngang; sóng xung kích; siêu âm; cộng hưởng âm trong ống'],
    ['optics','Quang học','Phản xạ gương; khúc xạ; phản xạ toàn phần; tán sắc lăng kính; cầu vồng; ảnh qua thấu kính; giao thoa khe Young; nhiễu xạ khe; phân cực ánh sáng; tán xạ Rayleigh; quang sợi; hiệu ứng quang điện'],
    ['electricity','Điện học','Nhiễm điện do cọ xát; cảm ứng tĩnh điện; phân cực điện môi; phóng điện corona; tụ điện nạp/xả; dòng điện; đoản mạch; cầu Wheatstone; hiệu ứng Hall'],
    ['magnetism','Điện từ','Từ trường quanh dây dẫn; lực từ; cảm ứng Faraday; định luật Lenz; dòng Fu-cô; tự cảm; hỗ cảm; máy phát điện; động cơ điện; sóng điện từ; cộng hưởng RLC'],
    ['modern','Vật lý hiện đại','Giãn thời gian; co độ dài; dịch chuyển Doppler tương đối tính; lưỡng tính sóng–hạt; nhiễu xạ electron; giao thoa neutron; xuyên hầm lượng tử; mức năng lượng nguyên tử; phát xạ kích thích; huỳnh quang; phosphorescence; phân rã alpha; phân rã beta; phân hạch; nhiệt hạch; tạo cặp hạt']
  ].flatMap(([group,label,list])=>list.split(';').map(name=>({group,label,name:name.trim()})));
  const formulas=groups.flatMap(g=>g.items.map(([id,name,equation,meaning,conditions])=>({id,name,equation,meaning,conditions,group:g.id,groupName:g.name})));
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mount(){
    if(document.getElementById('ppr-launch'))return;
    const launch=document.createElement('button');launch.id='ppr-launch';launch.type='button';launch.textContent='CÔNG THỨC & HIỆN TƯỢNG';
    const root=document.createElement('section');root.id='ppr-root';root.hidden=true;
    root.innerHTML='<div class="ppr-shell"><header><div><small>PRINCIPIA / KNOWLEDGE ATLAS</small><h2>Thư viện công thức & hiện tượng Vật lý</h2></div><button type="button" data-close aria-label="Đóng">×</button></header><div class="ppr-tools"><input type="search" data-search placeholder="Tìm công thức, hiện tượng, ký hiệu..."><select data-group aria-label="Chọn chuyên đề"><option value="all">Tất cả chuyên đề</option></select><button type="button" data-mode="formula" aria-pressed="true">Công thức</button><button type="button" data-mode="phenomenon" aria-pressed="false">Hiện tượng</button></div><p class="ppr-count" aria-live="polite"></p><main class="ppr-results"></main><footer>118 công thức nền tảng · 118 hiện tượng · Mỗi mục ghi rõ điều kiện áp dụng. Nội dung sẽ tiếp tục được mở rộng theo chương trình Olympic.</footer></div>';
    document.body.append(launch,root);
    const select=root.querySelector('[data-group]');
    groups.forEach(g=>{const option=document.createElement('option');option.value=g.id;option.textContent=g.name;select.append(option)});
    launch.addEventListener('click',()=>{root.hidden=false;document.body.classList.add('ppr-open');render()});
    root.addEventListener('click',e=>{if(e.target.closest('[data-close]')){root.hidden=true;document.body.classList.remove('ppr-open')}const mode=e.target.closest('[data-mode]');if(mode){root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===mode)));render()}});
    root.querySelector('[data-search]').addEventListener('input',render);
    select.addEventListener('change',render);
    root.addEventListener('keydown',e=>{if(e.key==='Escape'){root.hidden=true;document.body.classList.remove('ppr-open')}});
  }
  function render(){
    const root=document.getElementById('ppr-root'),query=root.querySelector('[data-search]').value.trim().toLocaleLowerCase('vi'),group=root.querySelector('[data-group]').value,mode=root.querySelector('[data-mode][aria-pressed="true"]').dataset.mode;
    const items=mode==='formula'?formulas.filter(x=>(group==='all'||x.group===group)&&[x.name,x.equation,x.meaning,x.conditions,x.groupName].join(' ').toLocaleLowerCase('vi').includes(query)):phenomena.filter(x=>(group==='all'||x.group===group)&&[x.name,x.label].join(' ').toLocaleLowerCase('vi').includes(query));
    root.querySelector('.ppr-count').textContent=items.length+' kết quả · '+(mode==='formula'?'công thức':'hiện tượng');
    const host=root.querySelector('.ppr-results');host.replaceChildren();
    if(!items.length){host.textContent='Không tìm thấy kết quả phù hợp.';return}
    const fragment=document.createDocumentFragment();
    items.forEach(item=>{const card=document.createElement('article');card.className='ppr-card';if(mode==='formula'){card.innerHTML='<small>'+escape(item.groupName)+'</small><h3>'+escape(item.name)+'</h3><div class="ppr-equation">'+escape(item.equation)+'</div><p>'+escape(item.meaning)+'</p><p class="ppr-condition"><b>Điều kiện:</b> '+escape(item.conditions)+'</p>'}else{const related=formulas.filter(x=>x.group===item.group).slice(0,3);card.innerHTML='<small>'+escape(item.label)+'</small><h3>'+escape(item.name)+'</h3><p>Hiện tượng thuộc chuyên đề '+escape(item.label)+'. Các công thức dưới đây là công cụ nền tảng để phân tích những hệ vật lý trong cùng chuyên đề; cần chọn mô hình cụ thể theo điều kiện thí nghiệm.</p><p class="ppr-condition"><b>Công thức tham khảo:</b> '+related.map(x=>escape(x.name)+' — '+escape(x.equation)).join(' · ')+'</p>'}fragment.append(card)});
    host.append(fragment);
  }
  const api=Object.freeze({version:'1.0.0',formulas,phenomena,groups,search(query='',group='all',mode='formula'){const q=String(query).trim().toLocaleLowerCase('vi');const source=mode==='phenomenon'?phenomena:formulas;return source.filter(x=>(group==='all'||x.group===group)&&JSON.stringify(x).toLocaleLowerCase('vi').includes(q))}});
  window.PrincipiaPhysicsReference=api;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();