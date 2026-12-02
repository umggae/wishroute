// 구간별 "지도 앱에서 길찾기" 링크.
// 형식은 카카오맵 공식 문서(apis.map.kakao.com/web/guide, URL 스킴)를 따른다:
//   https://map.kakao.com/link/by/{이동수단}/이름,위도,경도/이름,위도,경도
//   이동수단: car(자동차), traffic(대중교통). 좌표는 위도 다음 경도 순서.
//
// 네이버 지도는 공식 문서(guide.ncloud-docs.com의 지도 URL Scheme)에 길찾기용 웹 주소가 없고 앱 전용 주소(nmap://)만 있다.
// 그래서 안드로이드에서는 문서의 모바일 웹 방식인 intent 주소로(앱이 없으면 Play 스토어로 이동한다),
// 아이폰·아이패드에서는 앱 주소(nmap://)로 연결한다. 그 밖의 기기에서는 링크를 보여 주지 않는다.

// 이름에 쉼표나 슬래시가 있으면 주소 형식이 깨지므로 빼고, 한글은 주소용으로 인코딩한다.
function part(place) {
  const name = String(place.name).replace(/[,/]/g, ' ');
  return encodeURIComponent(name) + ',' + place.lat + ',' + place.lng;
}

export function kakaoRouteUrl(mode, from, to) {
  const by = mode === 'car' ? 'car' : 'traffic';
  return 'https://map.kakao.com/link/by/' + by + '/' + part(from) + '/' + part(to);
}

export function isAndroid(userAgent) {
  return /Android/i.test(String(userAgent ?? ''));
}

// 아이폰·아이패드. 아이패드 Safari는 기본으로 맥(Macintosh)이라고 알리므로 터치 화면 수로 함께 구분한다.
export function isIos(userAgent, maxTouchPoints) {
  const ua = String(userAgent ?? '');
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && Number(maxTouchPoints) > 1);
}

// 네이버 지도 앱 길찾기 주소의 공통 부분. appName: 문서가 모바일 웹에는 웹페이지 주소를 넣으라고 한 필수 값.
function naverRoutePath(mode, from, to, appName) {
  const query = Object.entries({
    slat: from.lat, slng: from.lng, sname: from.name,
    dlat: to.lat, dlng: to.lng, dname: to.name,
    appname: appName,
  })
    .map(([key, value]) => key + '=' + encodeURIComponent(String(value)))
    .join('&');
  return 'route/' + (mode === 'car' ? 'car' : 'public') + '?' + query;
}

export function naverAndroidRouteUrl(mode, from, to, appName) {
  return 'intent://' + naverRoutePath(mode, from, to, appName) +
    '#Intent;scheme=nmap;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;end';
}

export function naverIosRouteUrl(mode, from, to, appName) {
  return 'nmap://' + naverRoutePath(mode, from, to, appName);
}
