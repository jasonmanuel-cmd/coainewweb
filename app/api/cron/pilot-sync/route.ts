import {GET as desk} from '@/app/api/hq/desk/route';
export const maxDuration=60;
export const dynamic='force-dynamic';
export function GET(request:Request){
  return desk(new Request(new URL('/api/hq/desk?action=cron',request.url),{headers:request.headers}));
}
