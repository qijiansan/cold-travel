// 测试携程 Cookie 是否有效
const COOKIE = "nfes_isSupportWebP=1; ibu_country=CN; ibulocale=zh_cn; cookiePricesDisplayed=CNY; Hm_lvt_4a51227696a44e11b0c61f6105dc4ee4=1775989039; HMACCOUNT=782830123218B3BD; UBT_VID=1775989039180.ad38DFzxAG3C; ibu_hotel_search_date=%7B%22checkIn%22%3A%222026-05-01%22%2C%22checkOut%22%3A%222026-05-03%22%2C%22isChoseFlexible%22%3Afalse%2C%22flexibleDate%22%3A%7B%22selectNight%22%3A0%7D%2C%22dayFlexibility%22%3A0%7D; ibu_hotel_search_target=%7B%22countryId%22%3A1%2C%22provinceId%22%3A31%2C%22searchWord%22%3A%22%22%2C%22cityId%22%3A53%2C%22searchType%22%3A%22%22%2C%22searchValue%22%3A%22%22%2C%22cityName%22%3A%22%E7%90%BC%E4%B8%AD%22%7D; ibu_hotel_search_crn_guest=%7B%22adult%22%3A1%2C%22children%22%3A0%2C%22ages%22%3A%22%22%2C%22crn%22%3A1%7D; oldCurrency=CNY; GUID=09031154319611975719; nfes_isSupportWebP=1; MKT_CKID=1775989041464.0sdex.ko13; _RGUID=4ac23d4b-216c-4997-8d36-ca88a907a69e; GUID=09031154319611975719; IBU_showtotalamt=0; login_type=0; login_uid=; DUID=u=5F68C609732D1352F675FA8C0520579A&v=0; IsNonUser=F; AHeadUserInfo=VipGrade=5&VipGradeName=%B0%D7%D2%F8%B9%F3%B1%F6&UserName=&NoReadMessageCount=0; ibusite=CN; ibugroup=ctrip; ibulanguage=ZH-CN; Hm_lpvt_4a51227696a44e11b0c61f6105dc4ee4=1776010272; _bfa=1.1775989039180.ad38DFzxAG3C.1.1776010240798.1776010271536.2.3.10650171190; _jzqco=%7C%7C%7C%7C1775989041986%7C1.2064265118.1775989041470.1776010241411.1776010273022.1776010241411.1776010273022.0.0.0.4.4";

const payload = {
  request: {
    cityId: 1,
    checkIn: "2026-05-01",
    checkOut: "2026-05-03",
    roomCount: 1,
    adultNum: 2,
    childAges: [],
    searchType: "city",
    sortType: "default",
    pageNo: 1,
    pageSize: 5,
  },
  head: {
    cid: "09031030311014124838",
    ctok: "",
    cver: "1.0",
    lang: "01",
    sid: "8888",
    syscode: "09",
    auth: "",
  },
};

const resp = await fetch("https://hotels.ctrip.com/restapi/soa2/16196/json/hotel/search", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Cookie": COOKIE,
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Referer": "https://hotels.ctrip.com/",
    "Origin": "https://hotels.ctrip.com",
  },
  body: JSON.stringify(payload),
});

console.log("Status:", resp.status);
console.log("Headers:", Object.fromEntries([...resp.headers.entries()]));
const text = await resp.text();
console.log("Response length:", text.length);
try {
  const data = JSON.parse(text);
  console.log("Success:", data.success || data.code);
  if (data.response && data.response.hotelList) {
    const hotels = data.response.hotelList.hotels || [];
    console.log("Hotels found:", hotels.length);
    if (hotels.length > 0) {
      const prices = hotels.map(h => h.lowestPrice || h.price).filter(p => p > 0);
      console.log("Prices:", prices.slice(0, 10));
      if (prices.length > 0) {
        const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
        console.log("Avg price:", avg);
      }
    }
  } else {
    console.log("Response keys:", Object.keys(data));
    console.log("Full response:", JSON.stringify(data).substring(0, 500));
  }
} catch (e) {
  console.log("Parse error:", e.message);
  console.log("First 500 chars:", text.substring(0, 500));
}
