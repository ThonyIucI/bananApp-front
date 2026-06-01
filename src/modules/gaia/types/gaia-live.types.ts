export enum EGaiaLiveEvent {
  // Client → Server
  START = 'live:start',
  AUDIO = 'live:audio',
  TEXT = 'live:text',
  END = 'live:end',
  // Server → Client
  AUDIO_RESPONSE = 'live:audio_response',
  TEXT_RESPONSE = 'live:text_response',
  PENDING_ACTION = 'live:pending_action',
  TURN_COMPLETE = 'live:turn_complete',
  QUOTA_UPDATE = 'live:quota_update',
  QUOTA_EXCEEDED = 'live:quota_exceeded',
  ERROR = 'live:error',
}

export interface ILiveQuota {
  remaining: number;
  limit: number;
  percentage: number;
}

export interface IPendingAction {
  tool: string;
  payload: Record<string, unknown>;
  humanSummary: string;
}
