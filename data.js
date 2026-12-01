/* ==========================================================================
   FILE CẤU HÌNH & DỮ LIỆU DỰ ÁN: TẮT TIẾNG THẾ GIỚI, BẬT TIẾNG CHÍNH MÌNH
   Bạn chỉ cần chỉnh sửa bài đăng, ảnh, video, nhạc ngay trong file này!
   ========================================================================== */

// 0. (TÙY CHỌN) KẾT NỐI SUPABASE ĐỂ ĐỒNG BỘ BẢNG XẾP HẠNG & GÓC TÂM TƯ GIỮA NHIỀU NGƯỜI
const SUPABASE_CONFIG = {
    url: "",
    anonKey: ""
};

// 1. DANH SÁCH NHẠC THƯ GIÃN TRONG CHẾ ĐỘ "KHOẢNG LẶNG"
const MUSIC_TRACKS = [
    {
        id: "rain",
        title: "Mưa Rơi Ngoài Hiên",
        subtitle: "Tiếng mưa dịu nhẹ giúp làm dịu tâm trí",
        icon: "🌧️",
        type: "synth",
        preset: "rain"
    },
    {
        id: "ocean",
        title: "Sóng Biển Hoàng Hôn",
        subtitle: "Nhịp sóng êm ái hòa cùng nhịp thở sâu",
        icon: "🌊",
        type: "synth",
        preset: "ocean"
    },
    {
        id: "forest",
        title: "Khu Rừng & Chuông Gió",
        subtitle: "Gió nhẹ qua tán lá và thanh âm chuông gió",
        icon: "🍃",
        type: "synth",
        preset: "forest"
    },
    {
        id: "melody",
        title: "Giai Điệu Chữa Lành",
        subtitle: "Hòa âm nhẹ nhàng cho phút giây tự đối thoại",
        icon: "🎹",
        type: "synth",
        preset: "melody"
    }
];

// 2. CÂU HỎI TỰ ĐỐI THOẠI HIỂN THỊ KHI ĐẾM GIỜ
const REFLECTION_PROMPTS = [
    "Hôm nay, cảm xúc nào đang hiện diện rõ nhất trong lòng cậu?",
    "Nếu tạm gác lại kỳ vọng của mọi người xung quanh, cậu đang thực sự cần điều gì?",
    "Có điều nhỏ bé nào hôm nay khiến cậu thấy biết ơn hoặc nhẹ lòng một chút không?",
    "Hít một hơi thật sâu nhé: Cậu có đang quá khắt khe với chính mình không?",
    "Nếu được nói một câu vỗ về với phiên bản của mình hôm nay, cậu sẽ nói gì?"
];

// 3. DANH SÁCH CHỦ ĐỀ CẢM XÚC & BIỆT DANH DỄ THƯƠNG CHO "GÓC TÂM TƯ KHÔNG PHÁN XÉT"
const CONFESSION_MOODS = [
    { id: "ap-luc", label: "📚 Áp lực học tập", color: "#FCEAE2" },
    { id: "qua-tai", label: "📱 Quá tải mạng xã hội", color: "#E7F2F8" },
    { id: "co-don", label: "☁️ Cô đơn giữa đám đông", color: "#EFEAF8" },
    { id: "chong-chenh", label: "🌧️ Chông chênh, lo âu", color: "#FDF4D9" },
    { id: "tho-nhe", label: "🌿 Chỉ muốn thở nhẹ", color: "#E8F4EA" }
];

const CUTE_ALIASES = [
    "Đám Mây Nhỏ", "Hạt Mưa Ấm", "Chiếc Lá Non", "Chú Mèo Lười",
    "Cánh Hoa Cúc", "Ngọn Gió Chiều", "Vầng Trăng Khuyết", "Tách Trà Nhài",
    "Mầm Xanh Bé Xíu", "Ngôi Sao Trầm Lặng", "Chú Gấu Bông", "Sỏi Nhỏ Bên Suối"
];

const CUTE_AVATARS = ["🌱", "☁️", "🐱", "🌼", "🍵", "🌙", "🧸", "🦋", "🍀", "🐰"];

const BE_MAM_COMFORTS = [
    "Bé Mầm đã lắng nghe hết rồi nè. Cảm ơn cậu vì đã dũng cảm gọi tên cảm xúc của chính mình mà không che giấu nhé! 🌿",
    "Cậu đã cố gắng rất nhiều rồi. Ở đây không có đúng hay sai, không ai phán xét cậu đâu — cứ cho phép bản thân mệt một chút nha! 🫂",
    "Mọi tâm tư cậu gửi lại đây đều rất đáng được trân trọng. Hít một hơi thật sâu, mọi cơn mưa rồi cũng sẽ dịu lại thôi ✨",
    "Đừng ép bản thân lúc nào cũng phải thật ổn nhé. Chỉ cần cậu vẫn đang ngồi đây và lắng nghe chính mình, như vậy đã rất giỏi rồi! 💚"
];

// Dữ liệu mẫu mở đầu cho Góc Tâm Tư
const SEED_CONFESSIONS = [
    {
        id: "seed-c1",
        alias: "Đám Mây Nhỏ",
        avatar: "☁️",
        mood: "ap-luc",
        text: "Có những tối học xong đã 11 giờ đêm, mình rất mệt nhưng vẫn cứ cầm điện thoại lướt vô thức đến 1 giờ sáng vì sợ đi ngủ rồi ngày mai lại bắt đầu vòng lặp áp lực mới. Hôm nay thử bật 15 phút Khoảng Lặng mới thấy đầu óc nhẹ hơn hẳn.",
        time: "Hôm nay",
        hugs: 18,
        listens: 12,
        warmths: 9,
        isPrivate: false
    },
    {
        id: "seed-c2",
        alias: "Chiếc Lá Non",
        avatar: "🌱",
        mood: "co-don",
        text: "Ở lớp mình hay cười nói nhiều lắm, nhưng lúc đi về một mình trên đường lại thấy hụt hẫng kỳ lạ. Mình chỉ ước có một nơi để nói thật rằng hôm nay mình không ổn mà không bị ai bảo là 'làm quá lên'.",
        time: "Hôm qua",
        hugs: 24,
        listens: 19,
        warmths: 15,
        isPrivate: false
    },
    {
        id: "seed-c3",
        alias: "Tách Trà Nhài",
        avatar: "🍵",
        mood: "qua-tai",
        text: "Mỗi lần mở mạng xã hội thấy ai cũng giỏi, ai cũng đi chơi vui vẻ, mình lại thấy bản thân nhỏ bé và kém cỏi. Đang tập tắt thông báo 30 phút mỗi tối để quay về viết sổ tay chữa lành cùng nhóm.",
        time: "2 ngày trước",
        hugs: 21,
        listens: 14,
        warmths: 17,
        isPrivate: false
    },
    {
        id: "seed-c4",
        alias: "Vầng Trăng Khuyết",
        avatar: "🌙",
        mood: "tho-nhe",
        text: "Chỉ muốn gửi một lời cảm ơn tới những ai đang đọc dòng này. Dù hôm nay của cậu có hơi ồn ào hay chênh vênh một chút, mong cậu vẫn luôn dịu dàng với chính mình nhé!",
        time: "3 ngày trước",
        hugs: 31,
        listens: 16,
        warmths: 28,
        isPrivate: false
    }
];

// 4. DỮ LIỆU MỞ ĐẦU CHO BẢNG XẾP HẠNG "VƯỜN MẦM TĨNH LẶNG"
const SEED_LEADERBOARD = [
    { id: "lb-1", name: "Mầm Xanh 11A13", avatar: "🌿", minutes: 145, sessions: 8, sprouts: 14 },
    { id: "lb-2", name: "Tách Trà Nhài", avatar: "🍵", minutes: 120, sessions: 7, sprouts: 12 },
    { id: "lb-3", name: "Chú Mèo Lười", avatar: "🐱", minutes: 95, sessions: 6, sprouts: 9 },
    { id: "lb-4", name: "Đám Mây Nhỏ", avatar: "☁️", minutes: 75, sessions: 5, sprouts: 7 },
    { id: "lb-5", name: "Hạt Mưa Ấm", avatar: "🌧️", minutes: 50, sessions: 4, sprouts: 5 },
    { id: "lb-6", name: "Cánh Hoa Cúc", avatar: "🌼", minutes: 30, sessions: 2, sprouts: 3 }
];

// 5. KHO SẢN PHẨM KHÔNG GIỚI HẠN
const PROJECT_ITEMS = [
    // --- BÀI ĐĂNG ---
    {
        id: "post-1",
        category: "post",
        badge: "Phân tích • Thực trạng",
        title: "THỰC TRẠNG",
        excerpt: "NGƯỜI TRẺ HÔM NAY: KẾT NỐI NHIỀU HƠN, NHƯNG ĐÃ CÓ ĐỦ THỜI GIAN ĐỂ LẮNG NGHE CHÍNH MÌNH?",
        date: "Chuỗi bài nghiên cứu • Phần 1",
        coverEmoji: "🌐",
        colorTheme: "#E8F4EA",
        content: `
            <p>Chúng ta đang sống trong một thời đại mà chỉ với một chiếc điện thoại, thế giới dường như luôn nằm trong tầm tay. Chỉ một thao tác chạm, ta có thể biết bạn bè đang làm gì, những câu chuyện mới nhất đang diễn ra ở đâu hay thế giới ngoài kia đang thay đổi ra sao.</p>
            <p>Từng khoảng thời gian trong ngày dường như đều có thể được lấp đầy bởi những dòng tin nhắn, video ngắn và vô số thông tin nối tiếp nhau. Thế nhưng, giữa nhịp sống luôn vận động ấy, liệu chúng ta có đang dành đủ thời gian để lắng nghe chính mình?</p>
            <p><strong>📊 NHỮNG CON SỐ ĐÁNG SUY NGẪM VỀ ĐỜI SỐNG NGƯỜI TRẺ</strong></p>
            <p>Không cần tìm kiếm đâu xa, ngay tại Việt Nam, mức độ phổ biến của Internet trong đời sống thanh thiếu niên cũng đã được thể hiện qua những con số đáng chú ý.</p>
            <p>Theo báo cáo <em>Disrupting Harm in Viet Nam</em> do ECPAT, INTERPOL và UNICEF thực hiện, công bố năm 2022, có tới <strong>89%</strong> trẻ em từ 12–17 tuổi tại Việt Nam đã sử dụng Internet trong ba tháng trước khảo sát. Đáng chú ý hơn, trong nhóm trẻ có sử dụng Internet, <strong>87%</strong> truy cập Internet mỗi ngày.</p>
            <p>Những con số này phần nào cho thấy Internet đã trở thành một phần quen thuộc trong đời sống của thế hệ trẻ, từ học tập, giải trí cho đến duy trì các mối quan hệ xã hội.</p>
            <p>Nhưng liệu việc kết nối thường xuyên có phải lúc nào cũng mang đến những trải nghiệm tích cực?</p>
            <p>Theo báo cáo của Tổ chức Y tế Thế giới (WHO) khu vực châu Âu công bố vào tháng 9/2024, tỷ lệ thanh thiếu niên có dấu hiệu sử dụng mạng xã hội có vấn đề đã tăng từ <strong>7%</strong> năm 2018 lên <strong>11%</strong> năm 2022. Nghiên cứu được thực hiện trên gần 280.000 người trẻ tại 44 quốc gia và vùng lãnh thổ thuộc châu Âu, Trung Á và Canada.</p>
            <p>Đây không đơn thuần là câu chuyện về số giờ sử dụng điện thoại, mà còn liên quan đến khả năng kiểm soát việc sử dụng mạng xã hội và những ảnh hưởng tiêu cực mà hành vi này có thể gây ra trong đời sống thường ngày.</p>
            <p><strong>💭 VÀ ĐẰNG SAU NHỮNG CON SỐ ẤY LÀ ĐIỀU GÌ?</strong></p>
            <p>Bên cạnh câu chuyện về công nghệ, sức khỏe tinh thần của người trẻ cũng đang là một vấn đề cần được quan tâm.</p>
            <p>Theo Tổ chức Y tế Thế giới, trên phạm vi toàn cầu, cứ <strong>7 người</strong> trong độ tuổi 10–19 thì có khoảng <strong>1 người</strong> trải qua một rối loạn tâm thần. Tuổi vị thành niên vốn là giai đoạn con người trải qua nhiều thay đổi về cảm xúc, nhận thức, các mối quan hệ và quá trình hình thành bản sắc cá nhân.</p>
            <p>Những áp lực học tập, kỳ vọng từ gia đình, nhu cầu hòa nhập với bạn bè hay những băn khoăn về tương lai có thể khiến đời sống nội tâm của người trẻ trở nên phức tạp hơn bao giờ hết.</p>
            <p>Dĩ nhiên, không thể chỉ dựa vào những số liệu trên để kết luận rằng mạng xã hội là nguyên nhân gây ra các vấn đề tâm lý, hay việc thiếu khoảng lặng chính là nguyên nhân khiến người trẻ gặp khó khăn về tinh thần. Tuy nhiên, chúng đặt ra một vấn đề đáng để chúng ta suy ngẫm: Giữa một thế giới luôn đòi hỏi sự kết nối, người trẻ có đang dành quá ít thời gian để nhận diện và thấu hiểu chính mình?</p>
            <p>Có những nỗi buồn chưa kịp gọi thành tên, những áp lực chưa được sẻ chia và cả những câu hỏi về bản thân vẫn mãi bị gác lại giữa bộn bề cuộc sống. Đôi khi, chúng ta biết rất nhiều điều đang xảy ra ngoài kia, nhưng lại chưa thực sự hiểu những gì đang diễn ra bên trong chính mình.</p>
            <p><strong>🌿 KHOẢNG LẶNG – MỘT ĐIỀU ĐANG DẦN BỊ BỎ QUÊN?</strong></p>
            <p>Trong guồng quay của cuộc sống hiện đại, con người dường như đã quen với việc lấp đầy mọi khoảng trống bằng những hoạt động và sự kết nối. Thế nhưng, liệu chúng ta có từng nghĩ rằng đôi khi, chính những khoảng thời gian tưởng chừng trống rỗng ấy lại là điều mình đang cần?</p>
            <p>Khoảng lặng không nhất thiết phải là việc tách biệt hoàn toàn khỏi thế giới bên ngoài. Đó có thể chỉ là vài phút ngồi lại sau một ngày dài, một buổi đi dạo không bị gián đoạn bởi thông báo điện thoại, hay đơn giản là thời gian để mỗi người nhìn nhận lại những cảm xúc và suy nghĩ của mình.</p>
            <p>Bởi lẽ, khi không ngừng tiếp nhận những tiếng nói từ thế giới bên ngoài, chúng ta đôi khi lại quên mất rằng bản thân cũng có một tiếng nói nội tâm cần được lắng nghe.</p>
            <p>Và có lẽ, điều đáng quan tâm không phải là người trẻ đang kết nối với thế giới nhiều đến đâu, mà là trong hành trình ấy, họ còn dành được bao nhiêu không gian cho chính mình.</p>
        `
    },
    {
        id: "post-2",
        category: "post",
        badge: "Phân tích • Nguyên nhân",
        title: "🌿 ĐIỀU GÌ ĐANG KHIẾN NGƯỜI TRẺ NGÀY CÀNG KHÓ TÌM THẤY KHOẢNG LẶNG?",
        excerpt: "Bạn đã bao giờ tự nhủ hôm nay sẽ dành chút thời gian nghỉ ngơi, nhìn lại bản thân, nhưng rồi hàng loạt bài tập, tin nhắn và thông báo cứ thế cuốn bạn đi?",
        date: "Chuỗi bài nghiên cứu • Phần 2",
        coverEmoji: "💭",
        colorTheme: "#FCEEE6",
        content: `
            <p>Khoảng lặng để tự đối thoại vốn rất cần thiết, nhưng giữa nhịp sống hiện đại, việc duy trì nó lại không hề dễ dàng. Cùng điểm qua 4 nguyên nhân cốt lõi nhé!</p>
            <p><strong>📱 1. Sự bùng nổ của công nghệ và mạng xã hội</strong><br>
            Chiếc điện thoại giúp ta kết nối không giới hạn nhưng cũng lấp đầy mọi khoảng trống bằng thông báo và video ngắn liên tục.</p>
            <p>• Theo Tổng Y sĩ Hoa Kỳ (2023), <strong>95%</strong> thanh thiếu niên 13–17 tuổi sử dụng mạng xã hội. Báo cáo của WHO (2024) cũng cho thấy tỷ lệ thanh thiếu niên sử dụng mạng xã hội có vấn đề đã tăng từ <strong>7%</strong> (2018) lên <strong>11%</strong> (2022). Khi màn hình thâu tóm thời gian trống, ta dần quên mất tiếng nói bên trong.</p>
            <p><strong>📚 2. Áp lực học tập và kỳ vọng tương lai</strong><br>
            Cuộc sống của học sinh đôi khi giống như một đường đua không điểm dừng với bài kiểm tra, thi cử và kỳ vọng từ gia đình.</p>
            <p>• Theo báo cáo WHO (2024), có tới <strong>63%</strong> nữ sinh và <strong>43%</strong> nam sinh (trong nhóm 15 tuổi được khảo sát) cảm thấy áp lực nặng nề bởi bài vở. Khi tâm trí bận rộn chạy theo thành tích, việc dừng lại để thấu hiểu cảm xúc trở thành điều xa xỉ.</p>
            <p><strong>🌐 3. Áp lực hòa nhập và nỗi sợ bị bỏ lại</strong><br>
            Trên hành trình định hình bản sắc, việc nhìn thấy bạn bè đạt thành tích cao hay có cuộc sống đáng ngưỡng mộ dễ khiến người trẻ rơi vào vòng xoáy so sánh. WHO nhấn mạnh áp lực hòa nhập chính là một yếu tố lớn tạo nên căng thẳng tuổi vị thành niên, khiến ta chạy theo tiêu chuẩn bên ngoài mà đánh rơi chính mình.</p>
            <p><strong>🪞 4. Nỗi ngại đối diện với chính mình</strong><br>
            Một nguyên nhân sâu xa ít được chú ý là sự e ngại khi phải ở một mình với suy nghĩ nội tâm. Nghiên cứu của Naor &amp; Mayseless (2020) trên <em>Frontiers in Psychology</em> chỉ ra rằng sự tĩnh lặng đôi khi gắn liền với cảm giác cô đơn, nhàm chán hoặc lo âu. Khi âm thanh bên ngoài lắng xuống, ta buộc phải đối diện với những nỗi lo từng chối bỏ, khiến nhiều người chọn cách tìm sự giải trí để né tránh.</p>
            <p><strong>🌱 Tạm kết:</strong> Khoảng lặng không biến mất vì cuộc sống hết chỗ trống, mà vì chúng ta đã quen lấp đầy nó bằng những âm thanh từ thế giới bên ngoài. Đã đến lúc học cách tắt bớt tiếng ồn ngoài kia để lắng nghe chính mình!</p>
        `
    },
    {
        id: "post-3",
        category: "post",
        badge: "Phân tích • Giải pháp",
        title: "🌿 LÀM THẾ NÀO ĐỂ TẠO RA KHOẢNG LẶNG VÀ HỌC CÁCH LẮNG NGHE CHÍNH MÌNH?",
        excerpt: "Thực hành cùng chúng mình nhé",
        date: "Chuỗi bài nghiên cứu • Phần 3",
        coverEmoji: "🌿",
        colorTheme: "#EEF6EC",
        content: `
            <p>Giữa những bộn bề của học tập, các mối quan hệ và vô vàn thông tin từ mạng xã hội, đôi khi chúng ta quên mất rằng bản thân cũng cần được nghỉ ngơi và lắng nghe. Ta có thể dành hàng giờ để cập nhật cuộc sống của người khác, nhưng lại chẳng có nổi vài phút để tự hỏi: “Hôm nay mình thực sự cảm thấy thế nào?”</p>
            <p>Vậy làm thế nào để mỗi người trẻ có thể tìm lại những khoảng lặng cần thiết và biến chúng thành cơ hội để thấu hiểu bản thân?</p>
            <p><strong>💚 1. Chủ động dành thời gian tách mình khỏi những xao nhãng</strong><br>
            Không nhất thiết phải tìm đến một nơi thật yên tĩnh hay dành hàng giờ đồng hồ để ở một mình. Đôi khi, chỉ cần tạm rời xa điện thoại, hạn chế những thông báo không cần thiết và dành vài phút cho bản thân cũng đủ để ta có cơ hội lắng nghe những suy nghĩ bên trong.</p>
            <p><strong>💚 2. Học cách nhận diện và gọi tên cảm xúc</strong><br>
            Thay vì cố gắng phớt lờ những cảm xúc khó chịu, hãy thử dừng lại và tự hỏi: “Mình đang cảm thấy gì?”, “Điều gì khiến mình có cảm xúc này?”. Việc viết nhật ký, ghi lại suy nghĩ hoặc đơn giản là quan sát cảm xúc của bản thân có thể giúp ta hiểu rõ hơn những điều đang diễn ra bên trong.</p>
            <p><strong>💚 3. Xây dựng thói quen tự đối thoại tích cực</strong><br>
            Đừng để tiếng nói bên trong chỉ xoay quanh những lời trách móc và phán xét. Khi mắc sai lầm, thay vì tự hỏi “Tại sao mình lại tệ đến thế?”, hãy thử đổi thành “Mình có thể học được gì từ chuyện này?”. Hãy tập nhìn nhận bản thân bằng sự chân thành, thấu cảm và tinh thần hướng đến giải pháp.</p>
            <p><strong>💚 4. Phân biệt khoảng lặng với sự cô lập</strong><br>
            Ở một mình không đồng nghĩa với việc phải tách biệt khỏi mọi người. Khoảng lặng là khoảng thời gian ta chủ động dành cho bản thân để nghỉ ngơi và suy ngẫm, chứ không phải tự nhốt mình trong những suy nghĩ tiêu cực. Nếu cảm thấy quá tải hoặc khó khăn khi đối diện với cảm xúc, đừng ngần ngại chia sẻ với người thân, bạn bè hay người mà mình tin tưởng.</p>
            <p><strong>🌱</strong> Sau cùng, hãy bắt đầu từ những điều thật nhỏ. Một vài phút tạm ngắt kết nối, một trang nhật ký hay một cuộc trò chuyện chân thành với chính mình đều có thể trở thành bước khởi đầu cho hành trình thấu hiểu bản thân.</p>
            <p>Bởi khoảng lặng không phải để chúng ta trốn tránh thế giới bên ngoài, mà là để khi quay trở lại, ta hiểu rõ hơn mình đang nghĩ gì, cần gì và muốn bước tiếp như thế nào.</p>
        `
    },

    // --- BROCHURE ---
    {
        id: "brochure-1",
        category: "brochure",
        badge: "Brochure dự án",
        title: "Brochure 2 Mặt: Tắt Tiếng Thế Giới, Bật Tiếng Chính Mình (Mặt 1)",
        excerpt: "",
        image: "assets/images/brochure 1.jpg",
        downloadUrl: ""
    },
    {
        id: "brochure-2",
        category: "brochure",
        badge: "Brochure dự án",
        title: "Brochure 2 Mặt: Tắt Tiếng Thế Giới, Bật Tiếng Chính Mình (Mặt 2)",
        excerpt: "",
        image: "assets/images/brochure 2.jpg",
        downloadUrl: ""
    },

    // --- POSTER ---
    {
        id: "poster-1",
        category: "poster",
        badge: "Poster truyền thông",
        title: "Poster Chính Thức: Tắt Tiếng Thế Giới, Bật Tiếng Chính Mình",
        excerpt: "",
        image: "assets/images/poster 1.jpg"
    },
    {
        id: "poster-2",
        category: "poster",
        badge: "Poster thông điệp",
        title: "Poster Thông Điệp Khoảng Lặng",
        excerpt: "",
        image: "assets/images/poster 2.jpg"
    },

    // --- TRUYỆN 4-KOMA (4 ẢNH TRONG 1 MỤC) ---
    {
        id: "comic-1",
        category: "comic",
        badge: "Truyện 4-koma • Tập 01",
        title: "Khi chiếc điện thoại ngủ quên",
        excerpt: "Lát cắt đời thường dễ thương về thói quen lướt mạng vô thức và khoảnh khắc nhận ra mình cần được nghỉ ngơi.",
        date: "Truyện tranh 4 khung • 11A13",
        image: "assets/images/t1.jpg",
        content: `
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin: 12px 0;">
                <img src="assets/images/t1.jpg" alt="Khung 1" style="width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 14px;">
                <img src="assets/images/t2.jpg" alt="Khung 2" style="width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 14px;">
                <img src="assets/images/t3.jpg" alt="Khung 3" style="width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 14px;">
                <img src="assets/images/t4.jpg" alt="Khung 4" style="width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 14px;">
            </div>
        `
    },

    // --- SỔ NHẬT KÝ CHỮA LÀNH ---
    {
        id: "journal-1",
        category: "journal",
        badge: "Sổ tay Nhật ký chữa lành",
        title: "Sổ Tay: Tắt Tiếng Thế Giới, Bật Tiếng Chính Mình",
        excerpt: "Kết hợp cẩm nang thông tin dự án ở phần đầu và các trang nhật ký dẫn dắt tự đối thoại ở phần sau.",
        image: "assets/images/journal-cover.svg",
        downloadUrl: ""
    }
];