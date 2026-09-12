import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
export interface FounderDelivery {event_id:string;event_type:string;aggregate_id:string;aggregate_version:number;payload:unknown}
@Injectable()
export class FounderOutbox {
 private readonly logger = new Logger(FounderOutbox.name);
 constructor(private readonly db:DatabaseService){}
 /** Delivery is an injected worker boundary, never the Admission Commit. No provider enabled by default. */
 async dispatch(deliver:(event:FounderDelivery)=>Promise<void>):Promise<boolean>{
  const token=randomUUID();
  const event=await this.db.transaction(async tx=>{
   const row=(await tx.query<FounderDelivery>(`SELECT * FROM founder_outbox WHERE
     ((state='PENDING' AND next_attempt_at<=clock_timestamp()) OR (state='PROCESSING' AND lease_until<=clock_timestamp()))
     ORDER BY next_attempt_at,event_id LIMIT 1 FOR UPDATE SKIP LOCKED`)).rows[0];
   if(!row)return null;
   await tx.query(`UPDATE founder_outbox SET state='PROCESSING',attempts=attempts+1,
     lease_token=$2,lease_until=clock_timestamp()+interval '1 minute' WHERE event_id=$1`,[row.event_id,token]);
   return row;
  });
  if(!event)return false;
  try{
   await deliver(event);
   await this.db.query(`UPDATE founder_outbox SET state='DELIVERED',delivered_at=clock_timestamp(),lease_until=NULL
     WHERE event_id=$1 AND lease_token=$2 AND state='PROCESSING'`,[event.event_id,token]);
  }catch{
   this.logger.warn({event:'founders.outbox.delivery.failed',event_id:event.event_id});
   await this.db.query(`UPDATE founder_outbox SET state=CASE WHEN attempts>=10 THEN 'DEAD' ELSE 'PENDING' END,
     next_attempt_at=clock_timestamp()+least(attempts*attempts,3600)*interval '1 second',lease_until=NULL
     WHERE event_id=$1 AND lease_token=$2 AND state='PROCESSING'`,[event.event_id,token]);
  }
  return true;
 }
}
