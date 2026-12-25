/**
 * src/data/spot-local-tips.mjs
 *
 * 주요 거점 23곳(기존 8곳 + 신규 15곳)의 국·영문 실전 현장 팁 데이터.
 * data/cameras.json과 분리되어 있어 npm run collect 실행 시 덮어쓰이지 않는다.
 */

export const SPOT_LOCAL_TIPS = {
  // ===== 기존 인기 거점 8곳 =====
  'anbandegi-stargazing': {
    ko: {
      title: '안반데기 별보기 · 주차 · 접근 체크포인트',
      points: [
        '해발 1,100m 고랭지 배추밭 능선으로 평지보다 기온이 6~8°C 낮고 바람이 강합니다. 여름철에도 바람막이와 담요, 겨울철에는 완전 방한 복장이 필수입니다.',
        '멍에전망대 주차장 진입로는 야간에 가로등이 거의 없고 겨울철 결빙 구간이 잦으므로 출발 전 대관령·강릉 기온과 강수 여부를 반드시 확인하세요.',
        '은하수 관측은 5~9월 월몰 이후(달 밝기 30% 미만, 구름량 20% 이하)가 최적이며, 현장에서는 전조등·손전등을 최소화하는 별보기 에티켓을 지켜야 합니다.',
      ],
    },
    en: {
      title: 'Anbandegi Stargazing, Parking & Access Tips',
      points: [
        'At 1,100 m elevation, Anbandegi is typically 6–8°C colder and much windier than coastal Gangneung. Bring a windproof jacket even in summer and full winter gear from Nov to Mar.',
        'The mountain access road to Meonge Observatory has minimal lighting and frequent winter black ice; check nearby Daegwallyeong road conditions before driving up.',
        'Best Milky Way visibility runs May–September on low-moon nights (<30% illumination) with under 20% cloud cover. Dim headlights near the parking lot.',
      ],
    },
  },
  'balwangsan-peak-cablecar': {
    ko: {
      title: '발왕산 정상(1,458m) 케이블카 · 설경 체크포인트',
      points: [
        '발왕산 정상 기온은 용평 리조트 베이스보다 5~7°C 이상 낮고 체감온도가 급격히 떨어집니다. 강풍 시 케이블카 운행이 일시 중단될 수 있으니 풍속을 꼭 확인하세요.',
        '눈이 내린 다음 날 맑은 오전에는 스카이워크 일대에 상고대(눈꽃)가 가장 선명하게 피어납니다.',
        '모나 용평 리조트 드래곤프라자에서 케이블카로 편도 약 18분 소요되며, 무료 대형 주차장을 이용할 수 있습니다.',
      ],
    },
    en: {
      title: 'Balwangsan Peak (1,458 m) Cable Car & Snow Tips',
      points: [
        'Summit temperatures average 5–7°C colder than the Yongpyong base, and strong gusts can temporarily pause cable car operations—check wind speed before visiting.',
        'Clear mornings right after snowfall offer the best hoarfrost (snow-flower) views from the Skywalk.',
        'The 18-minute gondola departs from Dragon Plaza at Mona Yongpyong Resort, with spacious on-site parking.',
      ],
    },
  },
  'daegwallyeong-sheep-ranch': {
    ko: {
      title: '대관령 양떼목장 방문 · 복장 · 주차 팁',
      points: [
        '해발 850m 능선 산책로는 나무 그늘과 바람막이가 적어 실제 기온보다 체감온도가 훨씬 낮습니다. 겨울철 눈길에는 방수 등산화나 아이젠 착용을 권장합니다.',
        '영동고속도로 대관령IC에서 차량 5~10분 거리이며, 폭설 직후에는 대관령IC 실시간 CCTV로 제설 상태를 먼저 확인하면 안전합니다.',
        '맑은 날 오후에는 설원과 백두대간 능선 조망이 뛰어나며, 야간에는 인근 안반데기·대관령 고개와 연계해 별보기 코스로도 인기가 높습니다.',
      ],
    },
    en: {
      title: 'Daegwallyeong Sheep Ranch Visit & Gear Tips',
      points: [
        'The exposed 850 m ridge trail feels much colder than the air temperature due to wind chill. Waterproof boots or microspikes are recommended after snowfall.',
        'Located 5–10 minutes from Daegwallyeong IC on the Yeongdong Expressway; check the nearby Daegwallyeong IC live road CCTV after heavy snow.',
        'Clear winter afternoons offer sweeping snowy ridge views, and nearby passes are popular for evening stargazing.',
      ],
    },
  },
  'daegwallyeong-pass': {
    ko: {
      title: '대관령 고개 실시간 도로 · 겨울 결빙 주의 팁',
      points: [
        '영동고속도로 및 옛 대관령 고개는 강원 영서와 영동의 기상 경계 지점으로, 평창 쪽이 맑아도 강릉 방면 내리막에서 급격한 눈보라·안개가 발생할 수 있습니다.',
        '기온이 0°C 전후이거나 새벽 04~08시 사이에는 교량과 터널 출구 부근에 블랙아이스가 형성되기 쉬우니 실시간 CCTV 노면 상태를 꼭 확인하세요.',
        '강설 예보 시 스노우체인·윈터타이어를 준비하고, 급제동 대신 엔진브레이크를 사용해 서행 운전하는 것이 안전합니다.',
      ],
    },
    en: {
      title: 'Daegwallyeong Pass Live Road & Winter Driving Tips',
      points: [
        'Daegwallyeong sits on the weather divide between inland Pyeongchang and coastal Gangneung—heavy snow or fog can appear suddenly on the eastern descent.',
        'Black ice frequently forms near bridges and tunnel exits around 0°C, especially between 04:00 and 08:00. Check the live road CCTV surface before departure.',
        'Carry snow chains or winter tires during snow advisories and use engine braking on steep descents.',
      ],
    },
  },
  'yeongdong-daegwallyeong-ic': {
    ko: {
      title: '영동고속도로 대관령IC 진입 · 스키장/목장 이동 팁',
      points: [
        '용평·알펜시아 스키장, 삼양라운드힐, 대관령 양떼목장으로 진입하는 핵심 관문으로 겨울 주말 오전(08~11시)과 오후(16~19시) 정체가 잦습니다.',
        '폭설 시 IC 진출입 램프와 지방도 456호선 구간이 빠르게 결빙될 수 있으므로 실시간 도로 CCTV와 현재 강설량을 함께 확인하세요.',
        '인근 횡계 시내에서 주유·월동장구 점검을 마친 뒤 고지대 명소로 이동하면 한파 대비에 유리합니다.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Daegwallyeong IC Access Tips',
      points: [
        'Main highway gateway to Yongpyong, Alpensia, and Daegwallyeong ranches; expect winter weekend traffic between 08:00–11:00 and 16:00–19:00.',
        'Exit ramps and Local Road 456 freeze quickly during snowfall—verify live CCTV pavement conditions before exiting.',
        'Refuel and check winter gear in nearby Hoenggye town before heading up to higher mountain roads.',
      ],
    },
  },
  'hangyeryeong-pass': {
    ko: {
      title: '설악산 한계령(44번 국도) 주행 · 조망 팁',
      points: [
        '해발 920m 급경사·급커브가 연속되는 산악 도로로, 짙은 안개나 적설 시 시야 확보가 어렵습니다. 출발 전 실시간 도로 CCTV로 노면과 안개 유무를 확인하세요.',
        '한계령 휴게소 주차장은 설악산 서북능선과 남설악 계곡을 한눈에 조망할 수 있는 대표 포인트이며, 기온이 평지보다 크게 낮습니다.',
        '겨울 폭설 시 일시 통제될 수 있으므로 대안 경로인 서울양양고속도로 인제양양터널 구간 CCTV도 함께 참고하세요.',
      ],
    },
    en: {
      title: 'Hangyeryeong Pass (Route 44) Driving & View Tips',
      points: [
        'Steep switchbacks at 920 m elevation frequently experience dense mountain fog and icy corners—check the live CCTV before taking Route 44.',
        'Hangyeryeong Rest Area offers dramatic views of Seoraksan’s ridges, with noticeably colder wind chill than Inje or Yangyang.',
        'During heavy snowstorms, check the Seoul–Yangyang Expressway (Inje Tunnel) as a safer alternative route.',
      ],
    },
  },
  'ulsanbawi-misiryeong-live': {
    ko: {
      title: '울산바위 · 미시령 관통도로 실시간 확인 팁',
      points: [
        '미시령터널 요금소 방향 공식 라이브를 통해 설악산 울산바위의 구름·안개·적설 상태를 실시간으로 확인할 수 있습니다.',
        '미시령 구간은 영동 지역 대표 강풍 지대(양간지풍)로, 풍속이 10m/s 이상일 때는 차선 이탈에 주의하며 서행해야 합니다.',
        '속초·고성 방면 여행 시 미시령 옛길은 겨울 결빙·통제가 잦으므로 미시령 관통도로(터널) 이용을 권장합니다.',
      ],
    },
    en: {
      title: 'Ulsanbawi Rock & Misiryeong Tunnel Live Tips',
      points: [
        'Use the official Misiryeong Tollgate live stream to check real-time cloud cover, fog, and snow on Seoraksan’s iconic Ulsanbawi Rock.',
        'Misiryeong is known for strong mountain crosswinds—watch wind speed and keep both hands on the wheel when gusts exceed 10 m/s.',
        'In winter, take the Misiryeong Tunnel rather than the old mountain pass, which is prone to ice closures.',
      ],
    },
  },
  'elysian-gangchon-ski': {
    ko: {
      title: '엘리시안 강촌 스키장 접근 · 설질 확인 팁',
      points: [
        '경춘선 전철 및 ITX-청춘 백양리역에서 무료 셔틀로 바로 연결되어 서울·수도권에서 자차 없이도 당일치기·야간 스키 방문이 편리합니다.',
        '낮 기온이 영상으로 올라가는 날에는 오후 슬로프 설질이 부드러워지므로, 야간 정설 직후 시간대와 현재 기온을 확인하면 좋습니다.',
        '자차 이동 시 서울양양고속도로 강촌IC 인근 도로 결빙 및 주말 귀경 정체를 주변 도로 CCTV로 미리 체크하세요.',
      ],
    },
    en: {
      title: 'Elysian Gangchon Ski Access & Snow Tips',
      points: [
        'Directly accessible via ITX-Cheongchun or Gyeongchun Line to Baegyang-ri Station with a free resort shuttle—ideal for day trips from Seoul.',
        'On mild afternoons above 0°C, snow softens quickly; check temperatures and aim for freshly groomed night-ski sessions.',
        'If driving, monitor nearby Seoul–Yangyang Expressway road CCTVs for weekend return traffic and winter patches.',
      ],
    },
  },

  // ===== v0.6.0 신규 보강 주요 거점 15곳 =====
  'yeongyang-firefly-park': {
    ko: {
      title: '영양 반딧불이 생태공원 · 국제밤하늘보호공원 방문 팁',
      points: [
        '아시아 최초 국제밤하늘보호공원(Bortle 1급)으로, 국내에서 은하수와 성운이 가장 선명하게 관측되는 최상급 암흑하늘 거점입니다.',
        '수비면 생태공원 주차장은 무료 이용이 가능하며, 야간에는 천문대·생태공원 주변 차량 전조등과 실내등을 반드시 꺼야 합니다.',
        '5~9월(특히 8~9월 반딧불이 출현기 및 여름 은하수 시즌)이 최고 인기이며, 산간 분지 특성상 야간 이슬과 큰 일교차에 대비해 방수 겉옷과 렌즈 히터를 준비하세요.',
      ],
    },
    en: {
      title: 'Yeongyang Firefly Eco Park (International Dark Sky Park) Tips',
      points: [
        'Asia’s first IDA-designated International Dark Sky Park (Bortle 1), offering Korea’s crispest Milky Way and deep-sky visibility.',
        'Free parking is available at the eco park lot; switch off headlights and use red-light headlamps only after sunset.',
        'May–September is prime season for the Milky Way and fireflies. Pack dew heaters and warm layers for sudden mountain valley temperature drops.',
      ],
    },
  },
  'hapcheon-hwangmaesan': {
    ko: {
      title: '합천 황매산 정상·오토캠핑장 별보기 · 주차 팁',
      points: [
        '정상 바로 아래 해발 850m 주차장까지 차량으로 올라갈 수 있어, 도보 부담 없이 탁 트인 남쪽 지평선 은하수를 감상할 수 있습니다.',
        '4~5월 철쭉 시즌과 10~11월 억새 시즌 주말에는 정상 주차장이 조기 만차되므로 일몰 1~2시간 전 도착을 권장합니다.',
        '능선 개방 지대라 바람이 매우 강하므로 삼각대 무게추와 바람막이·핫팩을 챙기고, 겨울철에는 진입로 결빙 여부를 꼭 확인하세요.',
      ],
    },
    en: {
      title: 'Hapcheon Hwangmaesan Summit & Stargazing Tips',
      points: [
        'Paved roads reach the 850 m summit parking area, giving effortless access to wide southern Milky Way horizons.',
        'During royal azalea (Apr–May) and silver grass (Oct–Nov) weekends, parking fills early—arrive 1–2 hours before sunset.',
        'Strong ridge winds are common year-round; weight your tripod, pack windproof layers, and check for winter road ice.',
      ],
    },
  },
  'danyang-sobaeksan-yeonhwabong': {
    ko: {
      title: '단양 소백산 연화봉 · 죽령 접근 · 관측 팁',
      points: [
        '해발 1,383m 능선에 소백산천문대가 자리한 국내 대표 고지대 관측 권역으로, 투명도가 높은 맑은 날 별빛이 압도적입니다.',
        '죽령탐방지원센터 주차장에서 포장 임도를 따라 도보 약 2시간 30분 소요되며, 국립공원 야간 산행 규정과 입산 통제 시간을 사전에 확인해야 합니다.',
        '소백산은 사계절 강풍과 급변하는 운무로 유명하므로 겨울철 아이젠·스패츠·방풍 재킷과 예비 배터리를 반드시 지참하세요.',
      ],
    },
    en: {
      title: 'Sobaeksan Yeonhwabong & Jungnyeong Access Tips',
      points: [
        'Home to the Sobaeksan Optical Astronomy Observatory at 1,383 m, known for crystal-clear high-altitude night skies.',
        'The paved service road from Jungnyeong Trailhead takes about 2.5 hours on foot; verify National Park entry hours and night-hiking rules beforehand.',
        'Sobaeksan is famous for biting ridge winds and fast-moving clouds—pack windproof gear, traction cleats in winter, and spare batteries.',
      ],
    },
  },
  'muju-deogyusan-seolcheonbong': {
    ko: {
      title: '무주 덕유산 설천봉 곤도라 · 눈꽃·별보기 팁',
      points: [
        '무주덕유산리조트 관광곤도라로 해발 1,520m 설천봉까지 약 15분 만에 오를 수 있으며, 겨울 눈꽃 시즌 주말에는 사전 온라인 예약이 필수입니다.',
        '정상부는 리조트 하단보다 7~9°C 이상 낮고 돌풍이 잦아 강풍 시 곤도라가 조기 종료될 수 있으므로 출발 전 풍속과 기온을 꼭 확인하세요.',
        '향적봉 대피소 구간은 설경과 겨울 별자리가 뛰어나며, 눈길 산행 시 아이젠과 등산 스틱이 안전에 큰 도움이 됩니다.',
      ],
    },
    en: {
      title: 'Muju Deogyusan Seolcheonbong Gondola & Snow Tips',
      points: [
        'The resort gondola reaches 1,520 m Seolcheonbong in 15 minutes; advance online booking is strongly advised on winter weekends.',
        'Summit temperatures run 7–9°C colder than the base, and high winds can halt gondola service—check live wind speed before going.',
        'Microspikes and trekking poles are essential for icy steps between Seolcheonbong and Hyangjeokbong Peak.',
      ],
    },
  },
  'jeju-1100-altitude': {
    ko: {
      title: '제주 1100고지 휴게소 · 1100도로 결빙·별보기 팁',
      points: [
        '한라산 중턱 해발 1,100m에 위치해 제주시·서귀포시보다 기온이 훨씬 낮고, 겨울철 눈이 내리면 1100도로가 가장 먼저 통제되거나 체인 의무 구간이 됩니다.',
        '휴게소 주차장은 무료이며 맑은 밤에는 북쪽 한라산 능선과 남쪽 은하수를 동시에 감상할 수 있는 제주 최고 별보기 포인트입니다.',
        '제주 특유의 잦은 산간 안개와 구름 변화가 빠르므로 출발 직전 5일 야간 구름량 슬라이더와 강수 여부를 반드시 확인하세요.',
      ],
    },
    en: {
      title: 'Jeju 1100 Altitude Rest Area & Stargazing Tips',
      points: [
        'At 1,100 m on Hallasan’s flank, winter snow frequently triggers Road 1100 traffic restrictions or mandatory tire chains—check weather before driving.',
        'Free parking at the rest area offers one of Jeju’s darkest, easiest-to-reach spots for Milky Way and winter constellation viewing.',
        'Mountain fog rolls in quickly on Jeju; review the hourly cloud-cover slider right before heading up.',
      ],
    },
  },
  'taebaek-hambaeksan-manhangjae': {
    ko: {
      title: '태백 함백산 만항재(1,330m) · 국내 최고 포장 고개 팁',
      points: [
        '대한민국에서 차량으로 오를 수 있는 가장 높은 포장도로 고개(1,330m)로, 여름 야생화·은하수와 겨울 상고대·설경 명소로 손꼽힙니다.',
        '만항재 정상 쉼터와 산상의 화원 인근에 무료 주차 공간이 마련되어 있으며, 야간에는 기온이 영하권으로 빠르게 떨어지니 보온 장비를 충분히 챙기세요.',
        '겨울철 정선 고한·태백 방면 오르막은 적설량과 결빙 지속 기간이 길어 윈터타이어나 스노우체인 준비가 필수입니다.',
      ],
    },
    en: {
      title: 'Taebaek Hambaeksan Manhangjae (1,330 m) Pass Tips',
      points: [
        'Korea’s highest paved mountain pass accessible by car (1,330 m), famed for summer wildflowers, dark-sky Milky Way views, and winter hoarfrost.',
        'Free parking is available near the summit rest area; temperatures plunge rapidly after sunset, so bring extra thermal layers.',
        'Snow and ice linger longer on the Gohan–Taebaek climb—winter tires or snow chains are strongly recommended from Dec to Mar.',
      ],
    },
  },
  'hoengseong-taegisan': {
    ko: {
      title: '횡성 태기산 정상부 · 풍력발전기·은하수 차박 팁',
      points: [
        '수도권에서 영동고속도로 둔내IC를 거쳐 2시간 내외로 접근할 수 있어, 주말 은하수·풍력발전기 야경 출사지로 인기가 높습니다.',
        '양구두미재(해발 980m) 정상 부근에서 임도 초입 주차 후 도보 이동이 안전하며, 겨울철 폭설·결빙 시 일반 승용차의 임도 진입은 피해야 합니다.',
        '능선 바람이 매우 거세 체감온도가 급감하므로 방풍 텐트·핫팩·여분 보조배터리를 넉넉히 준비하세요.',
      ],
    },
    en: {
      title: 'Hoengseong Taegisan Wind Turbines & Stargazing Tips',
      points: [
        'About 2 hours from Seoul via Dunnae IC on the Yeongdong Expressway, popular for night-sky photography with ridge wind turbines.',
        'Park safely near Yanggudumijae Pass (980 m) and walk the upper ridge; avoid driving standard 2WD sedans onto icy forest tracks in winter.',
        'High ridge gusts drop wind chill dramatically—pack heavy windbreakers, hand warmers, and spare camera batteries.',
      ],
    },
  },
  'inje-jokyeongdong-achimgari': {
    ko: {
      title: '인제 조경동 · 아침가리 최상급 암흑하늘 탐방 팁',
      points: [
        '강원도 내에서도 인공 불빛이 거의 닿지 않는 Bortle 1급 오지 계곡으로, 맑은 밤하늘 별 밀도와 은하수 대비가 최상급입니다.',
        '방동약수~조경동교 일대는 산간 비포장·협소 구간이 많아 일몰 전 진입해 주차 위치를 확보하는 것이 안전하며, 야간 야생동물 출현에 주의하세요.',
        '계곡 특성상 습도와 새벽 안개가 잦으므로 카메라 결로 방지 핫팩과 방수 돗자리, 긴급 대비 식수·보온복을 챙기는 것이 좋습니다.',
      ],
    },
    en: {
      title: 'Inje Jokyeongdong & Achimgari Dark-Sky Valley Tips',
      points: [
        'One of Gangwon’s rarest Bortle 1 dark-sky valleys with virtually zero urban light glow and extraordinary Milky Way contrast.',
        'Narrow mountain roads near Bangdong Mineral Spring are best navigated before dusk; watch for wildlife and secure parking early.',
        'Valley humidity causes heavy overnight dew and morning mist—bring lens warmers, waterproof groundsheets, and warm layers.',
      ],
    },
  },
  'yongpyong-resort-dragon-plaza': {
    ko: {
      title: '모나 용평 스키장 드래곤프라자 · 슬로프 이용 팁',
      points: [
        '국내 최장 스키 시즌(11월 말~3월 말)을 운영하는 대표 리조트로, 공식 웹캠 링크와 현재 기온·풍속을 함께 보면 상단 슬로프 컨디션을 정확히 파악할 수 있습니다.',
        '주말 오전(08:30~10:30)에는 대관령IC~리조트 진입로와 주차장이 혼잡하므로 이른 출발이나 평창역 KTX 셔틀 이용이 편리합니다.',
        '레인보우·골드 상단 슬로프는 베이스보다 바람이 훨씬 강하므로 넥워머·고글·방풍 장갑을 반드시 착용하세요.',
      ],
    },
    en: {
      title: 'Mona Yongpyong Ski Resort Dragon Plaza Tips',
      points: [
        'Korea’s longest-running ski season (late Nov–late Mar); pair the official slope webcam with live temperature and wind speed to gauge upper-run snow.',
        'Weekend mornings (08:30–10:30) see heavy traffic from Daegwallyeong IC—arrive early or take the free shuttle from Jinbu (Odaesan) KTX Station.',
        'Upper Rainbow and Gold slopes are significantly windier than the base; pack a neck gaiter, goggles, and insulated gloves.',
      ],
    },
  },
  'high1-ski-resort': {
    ko: {
      title: '정선 하이원 리조트 스키장 · 설질·접근 팁',
      points: [
        '마운틴탑(1,340m)에서 이어지는 완만한 초보자 장거리 슬로프와 파우더 설질이 강점이며, 강풍 시 마운틴 곤도라 운행 여부를 미리 확인해야 합니다.',
        '태백·정선 고지대 국도(38번 국도)는 겨울 폭설 시 결빙 구간이 길게 이어지므로 출발 전 인근 도로 CCTV와 강설량을 반드시 확인하세요.',
        '마운틴 콘도·밸리 콘도 주차장 외에 고한역·사북역 무료 셔틀을 활용하면 눈길 운전 부담을 줄일 수 있습니다.',
      ],
    },
    en: {
      title: 'Jeongseon High1 Ski Resort Snow & Access Tips',
      points: [
        'Famed for dry high-altitude snow and scenic beginner runs from Mountain Top (1,340 m); check wind speed for gondola operation.',
        'Route 38 through Jeongseon and Taebaek often stays icy after snowstorms—check nearby road CCTVs and snowfall before driving.',
        'Free resort shuttles connect Gohan and Sabuk train stations directly to Mountain and Valley bases.',
      ],
    },
  },
  'alpensia-ski-resort': {
    ko: {
      title: '평창 알펜시아 리조트 스키장 · 실시간 라이브 팁',
      points: [
        '공식 유튜브 라이브를 통해 슬로프 적설 상태와 리프트 대기 줄, 안개 유무를 출발 전 실시간으로 확인할 수 있습니다.',
        '해발 700m 평창 대관령 분지에 위치해 가족 단위·초중급 스키어에게 적합하며, 인근 대관령IC에서 차량 5분 거리로 접근성이 뛰어납니다.',
        '야간 스키 시간대에는 기온이 영하 10°C 이하로 떨어지는 날이 많으므로 방한 이너웨어와 핫팩을 준비하세요.',
      ],
    },
    en: {
      title: 'Pyeongchang Alpensia Ski Resort Live View Tips',
      points: [
        'Check the official YouTube live stream to inspect slope snow coverage, lift lines, and fog before heading out.',
        'Located at 700 m elevation just 5 minutes from Daegwallyeong IC, ideal for families and beginner-to-intermediate skiers.',
        'Night-ski temperatures frequently drop below -10°C—dress in thermal base layers and bring hand warmers.',
      ],
    },
  },
  'gyeongpo-beach-gangneung': {
    ko: {
      title: '강릉 경포·강문해변 실시간 바다 · 일출 팁',
      points: [
        '공식 유튜브 라이브로 동해 파도 높이, 해무(바다 안개), 수평선 구름 상태를 실시간 확인한 뒤 일출·산책 일정을 잡을 수 있습니다.',
        '경포해변·강문해변 공영주차장이 해안도로를 따라 넓게 분포해 있으나, 연말연시·주말 일출 시간대에는 일출 40분 전 도착이 안전합니다.',
        '겨울철 동해안은 기온이 영서보다 높더라도 바닷바람으로 체감온도가 낮으니 모자와 방풍 외투를 챙기세요.',
      ],
    },
    en: {
      title: 'Gangneung Gyeongpo & Gangmun Beach Live Tips',
      points: [
        'Watch the official live camera to check East Sea wave height, sea fog, and horizon clouds before heading out for sunrise.',
        'Public beachside parking is plentiful, but arrive at least 40 minutes before sunrise on weekends and holidays.',
        'Even when coastal air feels milder than the mountains, brisk ocean winds make a windproof coat and beanie essential.',
      ],
    },
  },
  'yangyang-surfyy-beach': {
    ko: {
      title: '양양 하조대 · 서피비치 파도·바람 확인 팁',
      points: [
        '동해안 대표 서핑 거점으로, 출발 전 현재 풍속·풍향과 기온을 확인하면 파도 컨디션과 수트 두께 선택에 도움이 됩니다.',
        '전용 주차장과 하조대 해수욕장 공영주차장을 이용할 수 있으며, 여름 성수기 주말에는 오전 10시 이전 입차가 수월합니다.',
        '비수기·겨울철에도 일출과 탁 트인 에메랄드빛 바다 조망이 뛰어나 드라이브 코스로 인기가 높습니다.',
      ],
    },
    en: {
      title: 'Yangyang Hajodae & Surfyy Beach Wave Tips',
      points: [
        'Korea’s premier East Coast surf hub—check live wind speed and air temperature to plan swell conditions and wetsuit thickness.',
        'On-site and Hajodae public parking fill quickly on summer weekends; aim to arrive before 10:00.',
        'In winter and off-season, the beach remains a scenic sunrise and coastal-drive stop with crystal-clear water.',
      ],
    },
  },
  'seoraksan-sogongwon-cablecar': {
    ko: {
      title: '설악산 소공원 · 권금성 케이블카 방문 팁',
      points: [
        '권금성 케이블카는 현장 선착순 발권(온라인 예매 불가)이며, 설악산 특유의 강풍 시 운행이 수시로 중단되므로 방문 전 풍속 확인이 필수입니다.',
        '소공원 주차장은 단풍·눈꽃 시즌 주말 오전 8시 이전에 만차되는 경우가 많아 속초 시내버스(7번·7-1번) 이용이나 이른 방문을 권장합니다.',
        '비선대·울산바위 방면 탐방 시 계곡 그늘 구간은 봄철까지 잔설과 얼음이 남아 있으므로 아이젠을 챙기면 안전합니다.',
      ],
    },
    en: {
      title: 'Seoraksan Sogongwon & Cable Car Visit Tips',
      points: [
        'Gwongeumseong Cable Car tickets are sold on-site only (first-come, first-served), and high winds frequently suspend service—check wind speed first.',
        'Sogongwon parking often fills before 08:00 on peak autumn and winter weekends; consider Sokcho city buses 7 or 7-1.',
        'Shaded valley trails toward Biseondae and Ulsanbawi stay icy well into spring—carry lightweight traction cleats.',
      ],
    },
  },
  'misiryeong-tunnel-pass': {
    ko: {
      title: '미시령 관통도로(터널) 실시간 도로 · 강풍 주의 팁',
      points: [
        '인제와 속초·고성을 잇는 최단 루트로, 터널 통과 전후로 영서와 영동의 날씨가 극명하게 바뀌는 경우가 많습니다.',
        '속초 방면 내리막 구간은 5% 이상 급경사와 강풍(양간지풍)이 겹치므로 실시간 CCTV로 노면 적설·안개 상태를 확인하고 저단 기어로 감속 주행하세요.',
        '폭설 예보 시 미시령 옛길은 통제될 수 있으니 반드시 미시령 관통도로(터널) 또는 서울양양고속도로를 이용하세요.',
      ],
    },
    en: {
      title: 'Misiryeong Tunnel Pass Live Road & Wind Tips',
      points: [
        'The fastest link between Inje and Sokcho/Goseong—weather often shifts abruptly from sunny inland to snowy or foggy coastal skies at the tunnel exit.',
        'The steep eastern descent toward Sokcho faces strong crosswinds; inspect live road CCTV and use lower gears for speed control.',
        'Use the tunnel route or Seoul–Yangyang Expressway during snow advisories, as the old Misiryeong Pass frequently closes.',
      ],
    },
  },

  // ===== v0.6.1 신규 영문 확장 20곳 현장 팁 =====
  'jeongdongjin-beach': {
    ko: {
      title: '강릉 정동진 해변 · 모래시계공원 일출 방문 팁',
      points: [
        'KTX 정동진역에서 도보 2분 거리에 바다와 모래시계공원이 펼쳐져 자차 없이도 일출 여행이 가능합니다.',
        '겨울철 일출은 오전 7시 30분 전후이며, 해돋이 직전 해변 바람이 강하므로 패딩·모자·장갑을 챙기는 것이 좋습니다.',
        '수평선 구름 여부에 따라 일출 가시성이 달라지므로 출발 전 구름량과 강수 여부를 꼭 확인하세요.',
      ],
    },
    en: {
      title: 'Jeongdongjin Sunrise Beach & KTX Access Tips',
      points: [
        'Just a 2-minute walk from Jeongdongjin KTX Station, making it one of South Korea’s easiest car-free sunrise destinations from Seoul.',
        'Winter sunrise occurs around 07:30—coastal winds feel sharp before dawn, so bring a warm coat, gloves, and beanie.',
        'Horizon cloud cover makes or breaks the sunrise view; check live coastal weather and cloud percentage before heading out.',
      ],
    },
  },
  'chuam-candlestick-rock': {
    ko: {
      title: '동해 추암 촛대바위 · 출렁다리 일출 체크포인트',
      points: [
        '애국가 첫 소절 배경으로 유명한 동해안 대표 기암괴석 일출 명소이며, 출렁다리와 해안 산책로가 잘 정비되어 있습니다.',
        '추암해변 공영주차장이 무료로 넓게 운영되며, KTX 동해역이나 묵호역에서 택시로 10~15분이면 도착합니다.',
        '강풍이나 파도가 높은 날에는 출렁다리 통행이 일시 제한될 수 있으니 방문 전 풍속을 확인하세요.',
      ],
    },
    en: {
      title: 'Chuam Candlestick Rock & Suspension Bridge Tips',
      points: [
        'Famous for the dramatic sea stack featured in South Korea’s national anthem, paired with a scenic ocean suspension bridge.',
        'Free public parking sits right by the trailhead, or take a 10–15 minute taxi from Donghae or Mukho KTX Station.',
        'High winds or rough swells can temporarily close the suspension bridge—check live wind speed before visiting.',
      ],
    },
  },
  'jumunjin-breakwater': {
    ko: {
      title: '강릉 주문진 방파제(도깨비 촬영지) · 수산시장 팁',
      points: [
        '드라마 도깨비 촬영지로 국내외 여행객이 연중 찾는 명소이며, 인근 주문진 수산시장과 영진해변·BTS 버스정류장을 함께 둘러보기 좋습니다.',
        '파도가 높은 날에는 방파제 위로 너울이 넘칠 수 있으므로 풍속과 기상 특보를 확인하고 안전거리를 유지하세요.',
        '주말 낮에는 방파제 앞 공영주차장이 혼잡하므로 오전 일찍 방문하거나 인근 영진해변 방면 주차장을 활용하면 편리합니다.',
      ],
    },
    en: {
      title: 'Jumunjin Breakwater (Goblin Drama Spot) Visit Tips',
      points: [
        'Iconic filming location of the K-drama Goblin, easily combined with Jumunjin Seafood Market and the nearby BTS Bus Stop at Hyangho Beach.',
        'On windy days, ocean swells can splash over the stone pier—check live wind speed and keep a safe distance from breaking waves.',
        'Parking fills up on weekend afternoons; visit in the morning for softer light and shorter photo queues.',
      ],
    },
  },
  'yeongdong-jinbu-ic': {
    ko: {
      title: '영동고속도로 진부IC · 오대산·KTX 진부역 팁',
      points: [
        '오대산 월정사·선재길과 KTX 진부(오대산)역으로 연결되는 핵심 고속도로 진출입로입니다.',
        '겨울철 눈이 내리면 진부IC~월정사 국도 6호선 구간이 빠르게 쌓이므로 실시간 CCTV와 현재 기온을 미리 확인하세요.',
        '가을 단풍(10월 중하순)과 겨울 설경 시즌 주말 오전에는 정체가 잦아 이른 출발이 유리합니다.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Jinbu IC (Odaesan & KTX) Tips',
      points: [
        'Primary highway exit for Odaesan National Park (Woljeongsa Fir Forest) and Jinbu KTX Station.',
        'Route 6 between Jinbu IC and Woljeongsa accumulates snow rapidly in winter—check live CCTV pavement conditions before driving.',
        'Expect weekend delays during peak October foliage and snowy winter mornings; depart early for smooth parking.',
      ],
    },
  },
  'yeongdong-pyeongchang-ic': {
    ko: {
      title: '영동고속도로 평창IC · 장평·휘닉스 방면 팁',
      points: [
        '평창 장평터미널, 휘닉스 평창, 봉평 메밀꽃밭 방면으로 진입할 때 이용하는 영동고속도로 주요 IC입니다.',
        '고지대 분지 특성상 야간 복사냉각이 심해 영하 10°C 이하 한파와 새벽 안개가 자주 발생합니다.',
        '폭설 시 영동고속도로 정체가 시작되는 지점이므로 실시간 도로 CCTV로 차량 흐름과 제설 상태를 확인하세요.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Pyeongchang IC Driving Tips',
      points: [
        'Key highway gateway to Bongpyeong, Jangpyeong, and Phoenix Pyeongchang ski and mountain resorts.',
        'Highland valley nights drop below -10°C with frequent early-morning fog and frost on highway ramps.',
        'Monitor this live road CCTV during winter weekends to gauge snow removal and expressway traffic flow.',
      ],
    },
  },
  'yeongdong-dunnae-ic': {
    ko: {
      title: '영동고속도로 둔내IC · 웰리힐리파크·태기산 팁',
      points: [
        '횡성 웰리힐리파크 스키장과 태기산 은하수 명소로 올라가는 가장 빠른 고속도로 관문입니다.',
        '둔내IC 진출 후 스키장과 고갯길 방면은 경사가 있으므로 겨울철 눈 예보 시 스노우체인이나 윈터타이어를 권장합니다.',
        '인근 둔내 시내에서 식사·주유를 마친 뒤 야간 별보기나 스키 일정으로 이동하기 편리합니다.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Dunnae IC (Welli Hilli & Taegisan) Tips',
      points: [
        'Fastest expressway exit for Welli Hilli Park Ski Resort and Hoengseong Taegisan stargazing.',
        'Roads climbing from Dunnae IC toward ski slopes and mountain ridges get slippery during snowfall—winter tires are recommended.',
        'Stock up on fuel and warm supplies in Dunnae town before heading up for night stargazing.',
      ],
    },
  },
  'jinburyeong-pass': {
    ko: {
      title: '국도 46호선 진부령 정상(520m) · 고성·인제 팁',
      points: [
        '강원 북부 인제와 고성(화진포·송지호)을 잇는 대표 산악 고갯길로, 겨울철 전국 최고 수준의 적설량을 기록하는 구간입니다.',
        '강설·안개가 잦아 시야가 급격히 줄어들 수 있으므로 출발 전 실시간 도로 CCTV로 노면 적설 상태를 반드시 확인하세요.',
        '인근 알프스마을·소똥령 트레킹이나 고성 해변 드라이브 시 계절별 방풍·방한 복장을 준비하는 것이 좋습니다.',
      ],
    },
    en: {
      title: 'Jinburyeong Pass (Route 46) Snow & Scenic Drive Tips',
      points: [
        'Scenic northern mountain pass linking Inje with Goseong’s quiet beaches; one of Korea’s heaviest snowfall zones in winter.',
        'Dense mountain fog and sudden snow squalls can reduce visibility fast—check the live road CCTV before crossing.',
        'Pack warm windproof layers if combining the pass drive with Goseong coastal stops.',
      ],
    },
  },
  'seoul-yangyang-donghongcheon-ic': {
    ko: {
      title: '서울양양고속도로 동홍천IC · 비발디파크 방면 팁',
      points: [
        '홍천 비발디파크 스키장·오션월드와 인제·속초 방면 중간 거점으로 주말·성수기 교통량이 매우 많습니다.',
        '겨울철 터널 구간이 많아 터널 출구 결빙과 급정거에 주의해야 하며, 출발 전 실시간 CCTV로 정체 여부를 확인하세요.',
        '인근 홍천휴게소에서 차량 월동 상태와 기상 변화를 점검하기 좋습니다.',
      ],
    },
    en: {
      title: 'Seoul–Yangyang Expy Donghongcheon IC Tips',
      points: [
        'Major highway hub for Hongcheon Vivaldi Park Ski World and onward travel toward Seoraksan and Yangyang.',
        'Frequent mountain tunnels create sudden light and ice transitions at exits—check live CCTV for congestion and snow.',
        'Expect heavy westbound return traffic on Sunday afternoons during ski and summer beach seasons.',
      ],
    },
  },
  'its-ex-189s36p': {
    ko: {
      title: '동해고속도로 양양 인구 · 서핑 해변 구간 팁',
      points: [
        '양양 인구해변·죽도해변 서핑 타운 바로 옆을 지나는 동해고속도로 구간으로, 동해안 날씨와 안개 유무를 빠르게 확인할 수 있습니다.',
        '서핑 성수기(5~10월) 주말에는 인구·죽도 해변 진입로가 혼잡하므로 오전 일찍 도착하는 것이 유리합니다.',
        '동해안 특유의 돌풍과 너울 변화를 기상 요약의 풍속 정보와 함께 확인하세요.',
      ],
    },
    en: {
      title: 'Donghae Expy Ingu & Yangyang Surf Corridor Tips',
      points: [
        'Runs right beside Ingu and Jukdo Beaches—the heart of Korea’s surf culture—offering a live view of East Coast skies and fog.',
        'Weekend beach parking fills quickly from May to October; arrive in the morning for smoother access.',
        'Pair this live road view with live wind speed to check coastal gusts and surfing conditions.',
      ],
    },
  },
  'its-ex-189pvox': {
    ko: {
      title: '동해고속도로 망상해변 구간 · 오토캠핑 팁',
      points: [
        '동해 망상해수욕장과 망상오토캠핑리조트 인근 해안 고속도로 구간으로, 바다 안개와 강수 현황을 실시간 확인할 수 있습니다.',
        '넓은 백사장과 캠핑장이 있어 가족 여행객이 많으며, 겨울철에도 한적한 동해 바다 산책 코스로 인기가 높습니다.',
        '강풍 예보 시 캠핑 타프·텐트 고정과 해안도로 횡풍 운전에 유의하세요.',
      ],
    },
    en: {
      title: 'Donghae Expy Mangsang Beach Corridor Tips',
      points: [
        'Coastal highway stretch next to Mangsang Beach and Auto Camping Resort, useful for checking sea mist and rain.',
        'Wide sandy shores attract campers in summer and quiet ocean walks in winter.',
        'Watch crosswind speeds along the coastal highway and secure camping gear on breezy days.',
      ],
    },
  },
  'its-ex-189oyy0': {
    ko: {
      title: '동해고속도로 동해시 · 묵호·추암 진입 팁',
      points: [
        '동해시 묵호등대, 도째비골 스카이밸리, 추암 촛대바위로 이동하는 핵심 해안 관문입니다.',
        '겨울철 동해안 습설이 내릴 때 노면 적설 여부를 실시간 CCTV로 가장 먼저 확인할 수 있는 구간입니다.',
        'KTX 동해역·묵호역 이용객도 현지 강수·풍속 정보를 통해 해안 관광 일정을 조율하기 좋습니다.',
      ],
    },
    en: {
      title: 'Donghae City & Mukho/Chuam Coastal Gateway Tips',
      points: [
        'Main highway access to Mukho Lighthouse, Dojjaebigol Sky Valley, and Chuam Candlestick Rock.',
        'Check this live CCTV during East Coast wet-snow events to see real-time road conditions.',
        'KTX rail travelers arriving at Mukho or Donghae Station can also use the live weather card to plan coastal walks.',
      ],
    },
  },
  'its-ex-189ruy4': {
    ko: {
      title: '동해고속도로 옥계해변 · 해안 드라이브 팁',
      points: [
        '강릉 옥계해변과 정동진·동해시를 잇는 동해고속도로 구간으로, 동해안 해안 도로의 기상 변화를 한눈에 확인할 수 있습니다.',
        '옥계휴게소는 동해 바다 전망이 뛰어난 인기 쉼터로 드라이브 중 휴식하기 좋습니다.',
        '동해안 강풍·폭설 특보 시 실시간 CCTV로 시정과 노면 상태를 먼저 확인하세요.',
      ],
    },
    en: {
      title: 'Donghae Expy Okgye Beach & Ocean Rest Area Tips',
      points: [
        'Scenic coastal corridor linking Jeongdongjin and Donghae; Okgye Rest Area is famous for panoramic East Sea views.',
        'Ideal live checkpoint for coastal fog, rain, or sudden winter snow bands rolling off the ocean.',
        'Allow extra travel time on holiday mornings when sunrise traffic peaks along the coast.',
      ],
    },
  },
  'its-ex-pzux7n': {
    ko: {
      title: '서울양양고속도로 강촌 · 엘리시안 스키 관문 팁',
      points: [
        '춘천 강촌 레일바이크, 엘리시안 강촌 스키장, 북한강 드라이브 코스로 진입하는 핵심 구간입니다.',
        '강변과 산악 지형이 맞닿아 새벽 물안개와 겨울 서리·결빙이 잦으므로 출발 전 실시간 CCTV를 확인하세요.',
        '주말 오후 서울 방면 귀경 정체가 심한 구간이므로 출발 시간 분산이 유리합니다.',
      ],
    },
    en: {
      title: 'Seoul–Yangyang Expy Gangchon Gateway Tips',
      points: [
        'Direct highway access to Gangchon Rail Park, Elysian Gangchon Ski Resort, and scenic Bukhangang River drives.',
        'River valley mist and morning frost are common—check live CCTV visibility before early departures.',
        'Sunday afternoon westbound traffic toward Seoul gets heavy; consider leaving before 15:00 or taking the ITX train.',
      ],
    },
  },
  'its-ex-ok3bxc': {
    ko: {
      title: '서울양양고속도로 남춘천 · 남이섬 방면 팁',
      points: [
        '남이섬, 제이드가든, 김유정역 등 외국인 인기 관광지로 향하는 주요 고속도로 분기 구간입니다.',
        '춘천 분지 특성상 일교차가 크고 가을·겨울 오전 안개가 짙게 끼는 날이 많습니다.',
        '주말 나들이 시간대 정체 여부를 실시간 도로 CCTV로 미리 확인하면 이동 시간을 아낄 수 있습니다.',
      ],
    },
    en: {
      title: 'South Chuncheon & Nami Island Gateway Tips',
      points: [
        'Key highway approach for international favorites including Nami Island, Jade Garden, and Kim Yu-jeong Rail Park.',
        'Chuncheon’s lake basin sees thick autumn and winter morning fog—check visibility on the live CCTV.',
        'For stress-free weekends, compare highway traffic here against the ITX-Cheongchun train schedule.',
      ],
    },
  },
  'its-ex-16hzzj8': {
    ko: {
      title: '중앙고속도로 춘천 · 호반의 도시 진입 팁',
      points: [
        '춘천 시내, 삼악산 호수케이블카, 의암호 스카이워크, 닭갈비 골목으로 진입하는 중앙고속도로 종점 구간입니다.',
        '겨울철 강변 체감온도가 낮으므로 호수 케이블카 탑승 전 풍속과 기온을 꼭 확인하세요.',
        '강원 내륙 여행 시 원주·홍천·춘천 구간의 실시간 기상·노면 기준점으로 활용하기 좋습니다.',
      ],
    },
    en: {
      title: 'Jungang Expy Chuncheon City Gateway Tips',
      points: [
        'Gateway into Chuncheon’s Samaksan Lake Cable Car, Uiamho Skywalk, and famous Dakgalbi dining districts.',
        'Lakeside winds drop wind chill sharply in winter—check live wind speed before riding the Samaksan cable car.',
        'Useful live weather and road benchmark for inland Gangwon road trips.',
      ],
    },
  },
  'its-ex-1fylr2c': {
    ko: {
      title: '영동고속도로 면온 · 휘닉스 평창 리조트 팁',
      points: [
        '휘닉스 평창 스키장·블루캐니언과 차량 5분 거리에 위치한 영동고속도로 핵심 진출 구간입니다.',
        '해발 600m 이상 고지대라 서울에 비가 와도 면온 일대는 눈으로 바뀌는 경우가 많으니 실시간 CCTV를 꼭 확인하세요.',
        '겨울 주말 야간 스키 종료 시간대(21~23시)에는 노면 결빙에 주의해 서행 운전하세요.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Myeonon (Phoenix Pyeongchang) Tips',
      points: [
        'Just 5 minutes from Phoenix Pyeongchang Ski Resort—the most accurate live road check before your ski trip.',
        'Above 600 m elevation, rain in Seoul frequently turns into snow here; verify live pavement conditions before driving.',
        'Watch for black ice when departing after night-ski sessions between 21:00 and 23:00.',
      ],
    },
  },
  'its-ex-1fymxfz': {
    ko: {
      title: '영동고속도로 속사 · 계방산·오대산 관문 팁',
      points: [
        '겨울 눈꽃 산행 성지 계방산(운두령)과 오대산 이승복기념관·방아다리약수로 진입하는 영동고속도로 관문입니다.',
        '강원도 내에서도 손꼽히는 한파·다설 지역으로, 12~2월 계방산 산행 시 아이젠·스패츠·방풍 의류가 필수입니다.',
        '출발 전 실시간 도로 CCTV로 속사IC 일대 적설량과 시정을 확인하면 안전한 산행·드라이브에 도움이 됩니다.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Soksa (Gyebangsan & Odaesan) Tips',
      points: [
        'Gateway to Gyebangsan Mountain (Unduryeong Pass), one of Korea’s top winter snow-flower hiking peaks.',
        'Among Gangwon’s coldest and snowiest valleys—crampons, gaiters, and windproof shells are essential from Dec to Feb.',
        'Check this live CCTV for snowfall depth and road visibility before heading up toward Unduryeong.',
      ],
    },
  },
  jc: {
    ko: {
      title: '서울양양고속도로 양양JC · 속초·양양 분기점 팁',
      points: [
        '서울양양고속도로와 동해고속도로가 만나는 핵심 분기점으로, 속초·설악산(북쪽)과 강릉·하조대(남쪽) 이동의 기준점입니다.',
        '연휴·주말에는 양양JC 일대 합류 구간이 정체될 수 있어 실시간 CCTV로 소통 상태를 확인하면 경로 선택에 유리합니다.',
        '인제양양터널을 빠져나온 직후 동해안 강풍·폭설 변화를 가장 먼저 확인할 수 있습니다.',
      ],
    },
    en: {
      title: 'Yangyang JC (Sokcho & East Coast Junction) Tips',
      points: [
        'Major highway interchange connecting Seoul–Yangyang Expy with Donghae Expy toward Sokcho/Seoraksan (north) and Gangneung (south).',
        'Check live traffic flow here during holiday weekends before choosing coastal local roads or the expressway.',
        'Great checkpoint to spot sudden coastal wind or snow changes right after exiting the Inje–Yangyang Tunnel.',
      ],
    },
  },
  '115115': {
    ko: {
      title: '인제양양터널(11km) · 영서·영동 기상 경계 팁',
      points: [
        '대한민국 최장 도로 터널(10.96km)로, 백두대간을 관통하며 터널 입구(인제)와 출구(양양)의 날씨가 완전히 달라지는 대표 구간입니다.',
        '터널 진입 전후로 급격한 강설·안개·강풍이 나타날 수 있으므로 실시간 CCTV로 양양 방면 출구 기상을 미리 확인하세요.',
        '장대 터널 특성상 졸음운전 예방과 앞차 간 안전거리 확보, 전조등 점등이 필수입니다.',
      ],
    },
    en: {
      title: 'Inje–Yangyang Tunnel (Korea’s Longest 11 km Tunnel) Tips',
      points: [
        'South Korea’s longest road tunnel (10.96 km) cutting beneath the Baekdudaegan range—weather often flips completely between the Inje and Yangyang portals.',
        'Check this live CCTV to see whether snow, fog, or coastal rain awaits on the Yangyang side.',
        'Keep headlights on, maintain safe following distance, and stay alert throughout the 10-minute tunnel drive.',
      ],
    },
  },
  'its-ex-1v7pq65': {
    ko: {
      title: '동해고속도로 물치천교 · 낙산·속초 진입 팁',
      points: [
        '양양 낙산사·낙산해변과 속초 대포항·설악산 입구 사이를 잇는 동해안 핵심 고속도로 구간입니다.',
        '일출 명소 낙산사·물치항 인근의 구름량과 강수, 동해안 바람 상태를 출발 전 실시간으로 확인하기 좋습니다.',
        '주말·연휴에는 속초 방면 나들목 정체가 잦으므로 실시간 CCTV로 차량 흐름을 미리 체크하세요.',
      ],
    },
    en: {
      title: 'Donghae Expy Mulchi Bridge (Naksan & Sokcho) Tips',
      points: [
        'Scenic coastal bridge linking Naksansa Temple and Naksan Beach with Sokcho’s Daepo Port and Seoraksan entrance.',
        'Ideal live checkpoint for sunrise cloud cover, rain, and coastal wind before visiting Naksansa or Sokcho.',
        'Monitor weekend traffic toward Sokcho IC on the live CCTV to avoid peak bottlenecks.',
      ],
    },
  },

  // ===== v0.6.2 제주 핵심 거점 8곳 현장 팁 =====
  'hallasan-eorimok': {
    ko: {
      title: '한라산 어리목 탐방로 · 주차·겨울 설경 팁',
      points: [
        '사전 탐방 예약 없이 오를 수 있는 대표 한라산 코스(윗세오름·남벽분기점 방면)로, 겨울철 눈꽃 산행과 5~6월 철쭉 시즌에 인기가 높습니다.',
        '제주시외버스터미널에서 240번 버스로 접근 가능하며, 어리목 주차장은 겨울 주말 오전 8시 이전 만차가 잦아 이른 출발이 유리합니다.',
        '해발 970m 기점부터 바람과 안개 변화가 빠르므로 겨울철 아이젠·스패츠·방풍 재킷과 입산 통제 시간을 반드시 확인하세요.',
      ],
    },
    en: {
      title: 'Hallasan Eorimok Trailhead Access & Snow Tips',
      points: [
        'No advance hiking permit required (unlike summit trails), leading up to Witseoreum Shelter with stunning winter snow and May–June azaleas.',
        'Reachable from Jeju Intercity Bus Terminal via Bus 240; the parking lot often fills before 08:00 on snowy weekends.',
        'Weather shifts rapidly above 970 m—pack windproof layers, crampons and gaiters in winter, and verify trail cutoff times before starting.',
      ],
    },
  },
  'hallasan-seongpanak': {
    ko: {
      title: '한라산 성판악 탐방로 · 백록담 예약·주차 팁',
      points: [
        '백록담 정상(1,947m)에 오르는 가장 인기 있는 코스(편도 약 4시간 30분)로, 한라산 탐방예약시스템 사전 QR 예약이 필수입니다.',
        '성판악 주차장은 매우 협소해 새벽 6시 전후 만차되므로 제주국제대 환승주차장 주차 후 181·281번 버스를 이용하는 것이 가장 편리합니다.',
        '정상부는 제주 시내보다 10°C 이상 낮고 강풍 시 진달래밭 대피소 이후 통제될 수 있으니 출발 전 기온과 풍속을 꼭 확인하세요.',
      ],
    },
    en: {
      title: 'Hallasan Seongpanak Trail (Baengnokdam Summit) Tips',
      points: [
        'The most popular route to Baengnokdam Crater (1,947 m, ~4.5 hrs one way)—an online QR hiking permit is strictly required in advance.',
        'On-site parking fills before 06:00; park at Jeju International University Park-and-Ride and take Bus 181 or 281 directly to the trailhead.',
        'Summit temperatures drop 10°C+ below coastal Jeju, and high winds can close the upper section past Jindallaebat Shelter.',
      ],
    },
  },
  'hallasan-witseoreum': {
    ko: {
      title: '한라산 윗세오름(1,700m) · 상고대·강풍 체크 팁',
      points: [
        '어리목 또는 영실 코스로 2~2.5시간 오르면 만나는 해발 1,700m 고원 지대로, 겨울철 국내 최고 수준의 상고대(눈꽃)와 설원이 펼쳐집니다.',
        '나무가 거의 없는 개방 능선이라 제주 강풍이 그대로 불어오며 체감온도가 영하 15°C 이하로 급락할 수 있어 방풍·방한 장구가 필수입니다.',
        '구름이 낮게 깔리는 날은 시야가 10m 미만으로 줄어드므로 출발 전 구름량·풍속과 기상 특보를 꼭 점검하세요.',
      ],
    },
    en: {
      title: 'Hallasan Witseoreum (1,700 m) Hoarfrost & Wind Tips',
      points: [
        'Reached in 2–2.5 hours via Eorimok or Yeongsil trails (no permit needed), offering Korea’s most dramatic winter snow plains and June azaleas.',
        'The exposed alpine plateau takes the full brunt of Jeju winds, pushing wind chill below -15°C in winter—bring full windproof gear and crampons.',
        'Low clouds can drop visibility under 10 m quickly; check live wind speed and cloud cover before heading up.',
      ],
    },
  },
  'seongsan-ilchulbong': {
    ko: {
      title: '제주 성산일출봉 · 일출 시간·주차·접근 팁',
      points: [
        '유네스코 세계자연유산 화산 분화구로 정상까지 계단으로 약 20~25분 소요되며, 무료 탐방 구간(해녀의 집 방면)과 유료 정상 코스로 나뉩니다.',
        '일출 명소인 만큼 해돋이 40분 전 도착을 권장하며, 제주공항에서 111·112번 급행버스로 약 1시간 10분이면 바로 연결됩니다.',
        '바다와 맞닿은 동쪽 돌출 지형이라 바람이 매우 강하므로 모자·우산 대신 방풍 재킷을 착용하는 것이 안전합니다.',
      ],
    },
    en: {
      title: 'Seongsan Ilchulbong Sunrise Peak Visit Tips',
      points: [
        'UNESCO World Natural Heritage volcanic tuff cone—allow 20–25 minutes for the stairs to the rim, or enjoy the free coastal trail on the left.',
        'Arrive 40 minutes before sunrise for clear horizon views; Express Bus 111 or 112 runs directly from Jeju Airport (~70 min).',
        'Strong eastern sea winds make umbrellas impractical—wear a windbreaker and sturdy shoes.',
      ],
    },
  },
  'hyeopjae-beach': {
    ko: {
      title: '제주 협재 해수욕장 · 비양도 일몰·물때 팁',
      points: [
        '에메랄드빛 얕은 수심과 하얀 조개껍질 모래, 정면 비양도 전망이 어우러진 제주 서부 최고 인기 해변입니다.',
        '오전~이른 오후 썰물 시간대에 물빛이 가장 맑고 선명하며, 해 질 녘에는 비양도 너머 붉은 일몰 감상 명소로 유명합니다.',
        '제주시에서 202번 해안버스로 접근 가능하며, 한림공원과 금능해수욕장을 도보·차량 5분 내로 연계해 둘러보기 좋습니다.',
      ],
    },
    en: {
      title: 'Hyeopjae Beach & Biyangdo Sunset Tips',
      points: [
        'Famous for shallow turquoise water, white shell sand, and sweeping views of Biyangdo Island off Jeju’s west coast.',
        'Visit in late morning or early afternoon for the brightest emerald colors, and stay for sunset behind Biyangdo.',
        'Accessible via Bus 202 from Jeju City, and just minutes from Hallim Park and quieter Geumneung Beach.',
      ],
    },
  },
  'hamdeok-beach': {
    ko: {
      title: '제주 함덕 해수욕장 · 서우봉·야간 산책 팁',
      points: [
        '제주공항에서 차량 25~30분(101·300번대 버스 직통) 거리로 접근성이 뛰어나 여행 첫날·마지막 날 일정으로 가장 인기 높습니다.',
        '방파제 안쪽 수심이 얕고 잔잔해 가족 물놀이에 적합하며, 동쪽 서우봉 산책로에 오르면 함덕 바다 전경을 한눈에 담을 수 있습니다.',
        '해변 앞 카페·식당가와 야간 조명이 잘 조성되어 있어 여름철 야간 산책과 사계절 드라이브 코스로 좋습니다.',
      ],
    },
    en: {
      title: 'Hamdeok Beach & Seoubong Peak Visit Tips',
      points: [
        'Only 25–30 minutes east of Jeju Airport (direct buses available), making it an ideal first or last stop on your itinerary.',
        'Calm, shallow turquoise lagoons suit families and paddleboarding; walk up adjacent Seoubong Hill for panoramic coastal views.',
        'Lined with beachfront cafes and illuminated walkways, great for evening strolls year-round.',
      ],
    },
  },
  'seopjikoji': {
    ko: {
      title: '제주 섭지코지 · 유채꽃·억새·강풍 주의 팁',
      points: [
        '3~5월 노란 유채꽃과 10~11월 은빛 억새가 해안 절벽·등대와 어우러져 제주 동부 대표 포토 스팟으로 손꼽힙니다.',
        '성산일출봉에서 차량 10분 거리이며, 해안 능선 산책로(왕복 약 40~50분)는 그늘이 적어 여름엔 자외선 차단, 겨울엔 방풍 외투가 필수입니다.',
        '성산 방면 바다 풍속이 8m/s 이상인 날은 체감온도가 크게 낮아지므로 출발 전 기상 요약의 풍속을 꼭 확인하세요.',
      ],
    },
    en: {
      title: 'Seopjikoji Coastal Cliffs & Seasonal Tips',
      points: [
        'Iconic eastern headland famed for yellow canola blooms (Mar–May), silver grass (Oct–Nov), and views toward Seongsan Ilchulbong.',
        'Located 10 minutes from Seongsan; the exposed 45-minute coastal loop has little shade in summer and brisk winds in winter.',
        'Check live wind speed before visiting—gusts over 8 m/s make the cliff path feel much colder than Jeju City.',
      ],
    },
  },
  'jungmun-saekdal-beach': {
    ko: {
      title: '제주 중문 색달해변 · 서핑·파도·리조트 팁',
      points: [
        '제주 남부 중문관광단지 아래 자리한 국내 대표 서핑 해변으로, 태평양 방면에서 밀려오는 높은 파도와 4색 모래(진모살)가 특징입니다.',
        '제주공항 리무진 600번 버스로 중문단지까지 환승 없이 이동할 수 있어 외국인 자유여행객 접근성이 매우 좋습니다.',
        '파도와 이안류가 강한 편이므로 수영·서핑 전 현재 풍속·강수 여부와 현장 입수 통제 깃발을 반드시 확인하세요.',
      ],
    },
    en: {
      title: 'Jungmun Saekdal Beach Surfing & Resort Access Tips',
      points: [
        'Jeju’s premier southern surf beach beneath Jungmun Resort Complex, known for consistent Pacific swells and multi-colored volcanic sand.',
        'Direct Airport Limousine Bus 600 connects Jeju Airport straight to Jungmun, making it very convenient for international visitors.',
        'Waves and rip currents can be strong—check live wind conditions and local lifeguard flags before entering the water.',
      ],
    },
  },

  // ===== v0.6.3 부산 핵심 오션뷰·관광 거점 7곳 현장 팁 =====
  'haeundae-beach': {
    ko: {
      title: '부산 해운대 해수욕장 · 엑스더스카이 방문 팁',
      points: [
        '부산 지하철 2호선 해운대역(3·5번 출구)에서 도보 8분이면 백사장에 닿으며, 동쪽 끝 LCT 건물에 부산 엑스더스카이 전망대가 위치합니다.',
        '봄·초여름(4~6월)에는 해무(바다 안개)가 갑자기 몰려와 100층 전망대 시야가 가려질 수 있으니 출발 전 구름량과 강수 여부를 확인하세요.',
        '겨울철에도 바닷바람을 막아줄 방풍 재킷만 챙기면 동백섬·미포 방면 해변 산책로가 쾌적합니다.',
      ],
    },
    en: {
      title: 'Haeundae Beach & Busan X the Sky Visit Tips',
      points: [
        'An 8-minute walk from Haeundae Metro Station (Line 2, Exits 3 or 5), with the 100-story Busan X the Sky Observatory at the eastern end.',
        'Spring and early summer (Apr–Jun) can bring sudden sea fog that obscures observatory views—check cloud cover and visibility first.',
        'Combine the boardwalk with Dongbaek Island and Mipo Port; bring a light windbreaker for brisk evening ocean breezes.',
      ],
    },
  },
  'cheongsapo-blueline-park': {
    ko: {
      title: '청사포 · 해운대 블루라인파크 스카이캡슐 이용 팁',
      points: [
        '미포~청사포 스카이캡슐은 주말·성수기에 1~2주 전 온라인 사전 예약이 필수이며, 일몰 30~40분 전 시간대가 가장 인기 높습니다.',
        '청사포 다릿돌전망대와 빨간·하얀 등대 포토존은 맑은 날 오후 역광이 적고 바다 색감이 가장 선명합니다.',
        '지하철 2호선 장산역에서 마을버스(해운대구 2번) 또는 미포 정거장에서 해변열차로 편리하게 이동할 수 있습니다.',
      ],
    },
    en: {
      title: 'Cheongsapo & Blueline Park Sky Capsule Tips',
      points: [
        'Book the Mipo–Cheongsapo Sky Capsule online 1–2 weeks ahead—the golden-hour slot 30–40 minutes before sunset sells out first.',
        'Clear afternoons give the brightest ocean colors at Cheongsapo Daritdol Observatory and the famous twin red-and-white lighthouses.',
        'Easily reached via the Haeundae Beach Train from Mipo or local green Bus 2 from Jangsan Metro Station (Line 2).',
      ],
    },
  },
  'gwangalli-beach': {
    ko: {
      title: '광안리 해수욕장 · 토요일 광안리 M 드론 라이트쇼 팁',
      points: [
        '매주 토요일 저녁 2회 진행되는 광안리 드론쇼는 강풍(풍속 8~10m/s 이상)이나 비가 오면 당일 취소·지연될 수 있으므로 출발 전 실시간 풍속·강수 확인이 필수입니다.',
        '부산 지하철 2호선 광안역(3·5번 출구) 또는 금련산역에서 도보 10분 거리이며, 드론쇼 종료 직후에는 역 주변이 매우 혼잡합니다.',
        '해변 중앙~민락수변공원 방면이 광안대교 정면 야경과 드론쇼 관람에 가장 좋은 포인트입니다.',
      ],
    },
    en: {
      title: 'Gwangalli Beach & Saturday Drone Show Tips',
      points: [
        'The free Saturday night Gwangalli M Drone Light Show can be canceled or delayed by rain or winds over 8–10 m/s—always check live wind speed before heading out.',
        'A 10-minute walk from Gwangan or Geumnyeonsan Station (Line 2); expect crowded subway platforms right after the show.',
        'Center beach facing Gwangan Bridge offers the sharpest unobstructed framing for both the drone show and night skyline.',
      ],
    },
  },
  'songdo-marine-cable-car': {
    ko: {
      title: '부산 송도 해상케이블카 · 강풍 운행 확인 팁',
      points: [
        '바다 위를 가로지르는 해상 케이블카 특성상 풍속이 강하거나(통상 12~15m/s 이상) 낙뢰·태풍 특보 시 운행이 중단되므로 방문 전 실시간 풍속 확인이 필수입니다.',
        '부산역·남포동(자갈치역)에서 버스(6·26·30·71번) 또는 택시로 10~15분이면 송도베이스테이션에 도착합니다.',
        '비짓 부산 패스(Visit Busan Pass) 이용 시 크리스탈 캐빈 왕복 혜택이 포함되는 경우가 많으며, 암남공원 스카이파크와 함께 둘러보면 좋습니다.',
      ],
    },
    en: {
      title: 'Songdo Marine Cable Car & Wind Check Tips',
      points: [
        'Because gondolas cross open ocean, strong gusts (typically 12–15 m/s+) or lightning can pause operations—check live wind speed before visiting.',
        'Only 10–15 minutes by taxi or Bus 6/26/30/71 from Busan Station or Jagalchi/Nampo-dong.',
        'Popular with Visit Busan Pass holders; pair the Crystal Cruise ride with the Amnam Park coastal suspension bridge.',
      ],
    },
  },
  'taejongdae': {
    ko: {
      title: '부산 태종대 · 다누비열차·수국·해안 트레킹 팁',
      points: [
        '순환 다누비열차는 비가 많이 오거나 결빙·강풍 시 운행이 중단될 수 있으니 방문 전 강수량과 풍속을 미리 확인하세요.',
        '남포동·부산역에서 8·30·88·101번 시내버스로 태종대 종점까지 환승 없이 이동할 수 있습니다.',
        '6월 태종사 수국 시즌과 맑은 가을철 영도등대 전망대에서는 날씨가 좋으면 대마도까지 조망됩니다.',
      ],
    },
    en: {
      title: 'Taejongdae Cliffs & Danubi Train Visit Tips',
      points: [
        'The circular Danubi Train may suspend service in heavy rain or strong winds—check live weather before heading to Yeongdo.',
        'Direct city buses (8, 30, 88, 101) run from Busan Station and Nampo-dong straight to Taejongdae Terminal.',
        'Visit in June for Taejongsa hydrangeas or clear autumn mornings when Tsushima Island is visible from the lighthouse.',
      ],
    },
  },
  'gijang-osiria-skyline-luge': {
    ko: {
      title: '기장 오시리아 · 스카이라인 루지 · 해동용궁사 팁',
      points: [
        '야외 트랙을 달리는 스카이라인 루지는 비가 오거나 강풍 시 운행이 제한될 수 있으므로 방문 전 강수 여부와 풍속을 확인하세요.',
        '동해선 광역전철 오시리아역에서 도보 또는 택시 5분 거리이며, 롯데월드 어드벤처 부산과 해동용궁사를 하루 코스로 묶기 좋습니다.',
        '바다 절벽 위 해동용궁사는 일출과 오전 시간대가 가장 한산하고 사진이 잘 나옵니다.',
      ],
    },
    en: {
      title: 'Gijang Osiria, Skyline Luge & Seaside Temple Tips',
      points: [
        'Skyline Luge is an open-air hillside track—check live rain and wind conditions before booking your ride.',
        'Located 5 minutes from Osiria Station (Donghae Line), easily combined with Lotte World Busan and Haedong Yonggungsa Seaside Temple.',
        'Visit Haedong Yonggungsa early in the morning for softer coastal light and lighter crowds.',
      ],
    },
  },
  'dadaepo-beach': {
    ko: {
      title: '부산 다대포 해수욕장 · 일몰·꿈의 낙조분수 팁',
      points: [
        '부산 지하철 1호선 다대포해수욕장역(4번 출구) 바로 앞이라 외국인 여행객도 환승 없이 부산 최고 일몰을 감상할 수 있습니다.',
        '4~10월 저녁 운영되는 꿈의 낙조분수는 강풍·우천 시 취소될 수 있으므로 방문 전 풍속과 강수 여부를 꼭 확인하세요.',
        '일몰 30분 전 고우니 생태길 나무 데크와 몰운대 산책로를 함께 걸으면 붉게 물드는 낙동강 하구 풍경이 일품입니다.',
      ],
    },
    en: {
      title: 'Dadaepo Beach Sunset & Musical Fountain Tips',
      points: [
        'Steps away from Dadaepo Beach Metro Station (Line 1, Exit 4)—the easiest metro-accessible sunset beach in Busan.',
        'The evening Sunset Fountain of Dreams (Apr–Oct) can be canceled by rain or strong winds; verify live conditions before going.',
        'Walk the Gouni Ecological Boardwalk 30 minutes before sunset for golden reflections over the Nakdong River estuary.',
      ],
    },
  },

  // ===== v0.6.4 서울 풍경·계절 특화 랜드마크 6곳 현장 팁 =====
  'namsan-seoul-tower': {
    ko: {
      title: '남산 N서울타워 · 가시거리·접근·계절 팁',
      points: [
        '명동역(4호선)에서 남산 케이블카를 타거나 충무로·동대입구역에서 01A·01B 남산순환버스를 타면 정상 광장까지 가장 편하게 오를 수 있습니다.',
        '비 온 다음 날이나 북서풍이 부는 맑은 날에 가시거리가 가장 뛰어나며, 미세먼지·안개가 짙은 날은 전망대 시야가 흐려질 수 있으니 기상 요약과 구름량을 먼저 확인하세요.',
        '4월 초 벚꽃 산책로와 10월 말~11월 초 단풍길이 유명하며, 정상부는 도심보다 2~3°C 낮고 바람이 강하니 겉옷을 챙기세요.',
      ],
    },
    en: {
      title: 'Namsan N Seoul Tower Visibility & Access Tips',
      points: [
        'Take Namsan Cable Car from Myeongdong (Line 4) or Namsan Shuttle Bus 01A/01B from Chungmuro or Dongguk Univ. Station straight to the summit.',
        'Clearest panoramic views happen right after rain or on crisp northwest-wind days; check cloud cover and fog before purchasing observatory tickets.',
        'Peak cherry blossoms bloom in early April and autumn leaves peak late Oct–early Nov; pack an extra layer for summit evening breezes.',
      ],
    },
  },
  'banpo-hangang-park': {
    ko: {
      title: '반포 한강공원 · 달빛무지개분수·피크닉 팁',
      points: [
        '지하철 3·7·9호선 고속터미널역(8-1번 출구) 또는 9호선 신반포역에서 도보 12~15분 거리로 외국인 여행객도 쉽게 찾을 수 있습니다.',
        '4~10월 저녁 운영되는 반포대교 달빛무지개분수는 강풍이나 비가 오면 가동이 중단되므로 방문 전 풍속과 강수 여부를 꼭 확인하세요.',
        '해가 지면 강변 바람으로 체감온도가 빠르게 내려가니 피크닉 돗자리와 함께 가벼운 담요나 바람막이를 준비하면 쾌적합니다.',
      ],
    },
    en: {
      title: 'Banpo Hangang Park & Rainbow Fountain Tips',
      points: [
        'A 12–15 minute walk from Express Bus Terminal Station (Lines 3, 7, 9, Exit 8-1) or Sinbanpo Station (Line 9).',
        'The Banpo Bridge Moonlight Rainbow Fountain (Apr–Oct evenings) pauses in rain or strong river winds—check live wind and precipitation first.',
        'Riverfront air cools quickly after sunset; bring a light windbreaker or picnic blanket even on mild spring and autumn evenings.',
      ],
    },
  },
  'bukhansan-baegundae': {
    ko: {
      title: '북한산 백운대(836m) · 등산 접근·결빙 주의 팁',
      points: [
        '우이신설선 북한산우이역에서 도선사 방향 셔틀/택시로 백운대 탐방지원센터까지 이동하면 최단 코스(왕복 약 3~4시간)로 정상에 오를 수 있습니다.',
        '정상 직전 화강암 암반 구간은 비·눈·서리가 내리면 매우 미끄러우므로 12~2월 겨울 산행 시 아이젠과 방풍 장갑이 필수입니다.',
        '서울 도심보다 기온이 5~6°C 낮고 정상 돌풍이 강하므로 출발 전 풍속·강수량을 꼭 확인하세요.',
      ],
    },
    en: {
      title: 'Bukhansan Baegundae Peak (836 m) Hiking Tips',
      points: [
        'Take the Ui LRT to Bukhansan Ui Station, then a short taxi/bus to Baegundae Trailhead for the fastest 3–4 hour round-trip summit hike.',
        'The final granite slab section with steel cables gets very slippery in rain, frost, or snow—wear grippy boots and bring crampons from Dec to Feb.',
        'Summit air runs 5–6°C colder than downtown Seoul with strong gusts; check live wind speed before starting.',
      ],
    },
  },
  'gyeongbokgung-palace': {
    ko: {
      title: '경복궁 · 광화문 사계절 방문·한복·설경 팁',
      points: [
        '지하철 3호선 경복궁역(5번 출구) 또는 5호선 광화문역 바로 앞이며, 매주 화요일은 정기 휴궁일이므로 일정을 미리 확인하세요.',
        '눈이 내린 겨울 아침에는 기와지붕과 경회루 설경이 압도적이며, 4월 벚꽃·10월 말~11월 초 향원정 단풍 시즌에도 방문객이 몰립니다.',
        '넓은 야외 마당을 걸어야 하므로 여름엔 양산·생수, 겨울 한복 체험 시에는 안에 얇은 보온 내의와 핫팩을 챙기면 좋습니다.',
      ],
    },
    en: {
      title: 'Gyeongbokgung Palace Seasonal Visit & Hanbok Tips',
      points: [
        'Steps from Gyeongbokgung Station (Line 3, Exit 5) or Gwanghwamun Station (Line 5); note that the palace is closed every Tuesday.',
        'Fresh winter snowfall creates magical tiled-roof views at Gyeonghoeru Pavilion, while April blossoms and late-Oct foliage are peak photo seasons.',
        'The open palace courtyards offer little shade or wind shelter—pack sun protection in summer and thermal layers under Hanbok in winter.',
      ],
    },
  },
  'seokchon-lake-lotte-tower': {
    ko: {
      title: '석촌호수 · 롯데월드타워 서울스카이 가시거리 팁',
      points: [
        '지하철 2·8호선 잠실역(2·3·10번 출구)과 바로 연결되어 비가 오는 날에도 롯데월드몰·아쿠아리움 등 실내 코스로 쉽게 전환할 수 있습니다.',
        '123층 서울스카이 전망대는 구름이 낮게 깔리거나 안개·미세먼지가 심한 날 가시거리가 크게 줄어들므로 입장 전 구름량과 강수 여부를 확인하세요.',
        '4월 초 석촌호수 벚꽃축제는 서울 최고 인기 명소로, 혼잡을 피하려면 평일 오전 9시 이전 방문을 추천합니다.',
      ],
    },
    en: {
      title: 'Seokchon Lake & Lotte World Tower Visibility Tips',
      points: [
        'Directly connected to Jamsil Station (Lines 2 & 8), making it easy to pivot indoors to Lotte World Mall or Aquarium if it rains.',
        'Low clouds and haze can limit visibility from the 123rd-floor Seoul Sky Observatory—check live cloud cover and weather before buying tickets.',
        'Seokchon Lake is Seoul’s premier early-April cherry blossom walk; visit before 09:00 on weekdays for quieter photos.',
      ],
    },
  },
  'bugak-skyway-pavilion': {
    ko: {
      title: '북악스카이웨이 팔각정 · 서울 파노라마 야경 팁',
      points: [
        '남산과 북한산, 서울 도심 야경을 360도로 조망할 수 있는 대표 드라이브 명소로, 팔각정 공영주차장을 이용할 수 있습니다.',
        '대중교통 이용 시 한성대입구역(4호선)에서 1111·2112번 버스로 성북동 방면 이동 후 택시로 10분이면 정상에 도착합니다.',
        '해발 342m 산 능선이라 야간 체감온도가 도심보다 훨씬 낮고 겨울철 도로 결빙 위험이 있으니 강수·기온을 미리 확인하세요.',
      ],
    },
    en: {
      title: 'Bugak Skyway Pavilion Panoramic Night View Tips',
      points: [
        'Offers sweeping 360-degree views of Namsan, Bukhansan, and downtown Seoul; public parking is available right at the summit pavilion.',
        'Without a car, take a 10-minute taxi from Hansung Univ. Station (Line 4) or Gyeongbokgung Station up the scenic ridge road.',
        'At 342 m elevation, evening breezes feel noticeably colder than downtown—check winter temperatures for icy road patches.',
      ],
    },
  },
};
