export const EVENTS = {
    CLIENT       : {
        CLIENT_CHANGED_NAME: 'client_changed_name',
    },
    ROOM         : {
        CLIENT_JOINED_ROOM    : 'client_joined_room',
        CLIENT_LEFT_ROOM      : 'client_left_room',
        CLIENT_LIST_UPDATE    : 'client_list_update',
        CLIENT_REQUESTS_OWNER : 'client_requests_owner',
        CLIENT_REFUSES_REQUEST: 'client_refuses_request',
        CLIENT_GRANTS_OWNER   : 'client_grants_owner',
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
        MANAGER_GET_PLAYLIST        : 'manager_get_playlist',
        MANAGER_LOAD_NEXT_VIDEO     : 'manager_load_next_video',
        MANAGER_ADD_TO_PLAYLIST     : 'manager_add_to_playlist',
        MANAGER_REMOVE_FROM_PLAYLIST: 'manager_remove_from_playlist',
        MANAGER_SWAP_VIDEO_POSITIONS: 'manager_swap_video_positions',
        MANAGER_CLEAR_PLAYLIST      : 'manager_clear_playlist',
    },
    RATE_LIMIT   : {
        EXCEEDED: 'rate_limit_exceeded',
    }
};
