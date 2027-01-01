import {
  useRealtime,
  type CampaignStatusUpdate,
  type CampaignStatusUpdateCallback,
} from '@/lib/realtime';

export type { CampaignStatusUpdate, CampaignStatusUpdateCallback };

export const useRealtimeUpdates = () => {
  const { isConnected, connectionState, error, reconnect, onCampaignStatusUpdate } =
    useRealtime();

  return {
    isConnected,
    connectionState,
    error,
    reconnect,
    onCampaignStatusUpdate,
  };
};
