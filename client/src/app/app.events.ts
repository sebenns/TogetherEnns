export const EVENTS = {
    ROOM   : {
        CLIENT_JOINED_ROOM    : 'client_joined_room',
        CLIENT_LEFT_ROOM      : 'client_left_room',
        CLIENT_REQUESTS_OWNER : 'client_requests_owner',
        CLIENT_REFUSES_REQUEST: 'client_refuses_request',
        CLIENT_GRANTS_OWNER   : 'client_grants_owner',
        CLIENT_CHANGED_NAME   : 'client_changed_name',
    },
    SETTING: {
        INITIALIZED_SETTINGS: 'settings_initialize',
        CLIENT_HAS_CHANGED  : 'settings_have_changed',
    }
};

