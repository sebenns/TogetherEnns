export const EVENTS = {
    ROOM        : {
        CLIENT_JOINED_ROOM    : 'client_joined_room',
        CLIENT_LEFT_ROOM      : 'client_left_room',
        CLIENT_REQUESTS_OWNER : 'client_requests_owner',
        CLIENT_REFUSES_REQUEST: 'client_refuses_request',
        CLIENT_GRANTS_OWNER   : 'client_grants_owner',
        CLIENT_CHANGED_NAME   : 'client_changed_name',
    },
    SETTING     : {
        INITIALIZED_SETTINGS: 'settings_initialize',
        CLIENT_HAS_CHANGED  : 'settings_have_changed',
    },
    VIDEO_PLAYER: {
        CLIENT_PLAYER_READY  : 'client_player_ready',
        CLIENT_BUFFERED_VIDEO: 'client_buffered_video',
        CLIENT_UPDATED_TIME  : 'client_updated_time',
        CLIENT_CHANGED_RATE  : 'client_changed_rate',
        CLIENT_ENDED_VIDEO   : 'client_ended_video',
        CLIENT_PLAYED_VIDEO  : 'client_played_video',
        CLIENT_PAUSED_VIDEO  : 'client_paused_video',
    }
};

