import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Rate } from 'k6/metrics';


export const getHomepageDuration = new Trend('get_homepage', true);
export const RateContentOK = new Rate('content_OK');

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.30'],     
    get_homepage: ['p(99)<500'],        
    content_OK: ['rate>0.95']          
  },
  stages: [
    { duration: '10s', target: 2 },  
    { duration: '15s', target: 5 }   
  ]
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  
  const baseUrl = 'https://test.k6.io';

  const OK = 200;

  const res = http.get(baseUrl);

  getHomepageDuration.add(res.timings.duration);

  RateContentOK.add(res.status === OK);

  check(res, {
    'GET Homepage - Status 200': () => res.status === OK
  });
}