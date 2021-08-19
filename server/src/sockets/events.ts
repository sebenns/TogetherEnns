export const EVENTS = {
    ROOM         : {
        CLIENT_JOINED_ROOM    : 'client_joined_room',
        CLIENT_LEFT_ROOM      : 'client_left_room',
        CLIENT_LIST_UPDATE    : 'client_list_update',
        CLIENT_REQUESTS_OWNER : 'client_requests_owner',
        CLIENT_REFUSES_REQUEST: 'client_refuses_request',
        CLIENT_GRANTS_OWNER   : 'client_grants_owner',
        CLIENT_CHANGED_NAME   : 'client_changed_name',
    },
    SETTING      : {
        INITIALIZED_SETTINGS: 'settings_initialize',
        CLIENT_HAS_CHANGED  : 'settings_have_changed',
    },
    VIDEO_PLAYER : {
        CLIENT_PLAYER_READY  : 'client_player_ready',
        CLIENT_PROGRESS_VIDEO: 'client_progress_video',
        CLIENT_SYNC_VIDEO    : 'client_updated_time',
        CLIENT_CHANGED_SPEED : 'client_changed_speed',
        CLIENT_STARTED_VIDEO : 'client_started_video',
        CLIENT_STOPPED_VIDEO : 'client_stopped_video',
        CLIENT_FINISHED_VIDEO: 'client_finished_video',
        CLIENT_GET_VIDEO     : 'client_get_video',
    },
    VIDEO_MANAGER: {
        LOAD_NEXT_VIDEO     : 'load_next_video',
        LOAD_PREVIOUS_VIDEO : 'load_prev_video',
        ADD_TO_PLAYLIST     : 'add_to_playlist',
        REMOVE_FROM_PLAYLIST: 'remove_from_playlist',
        SWAP_VIDEO_POSITIONS: 'swap_video_positions'
    },
    RATE_LIMIT   : {
        EXCEEDED: 'rate_limit_exceeded',
    }
};
