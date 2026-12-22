import type { LoginPage } from 'app/(innlogget)/components/Login/types'
import type { ScreenSizeKey } from 'app/(innlogget)/tavler/[id]/rediger/components/PreviewSection/utils'
import type { TypeOfPlace } from 'app/(innlogget)/utils/fetch'

export const LOCATIONS = {
    LandingPage: 'landing_page',
    NavBar: 'nav_bar',
    BoardWithoutUser: 'board_without_user',
    Footer: 'footer',
    UserModal: 'user_modal',
    Admin: 'admin',
    Folder: 'folder',
    BoardPage: 'board_page',
    AdminTable: 'admin_table',
    EditBoardPage: 'edit_board_page',
    EditBoardWithoutUser: 'edit_board_without_user',
} as const

type Location = (typeof LOCATIONS)[keyof typeof LOCATIONS]
type WithLocation<L extends Location> = { location: L }

export type EventMap = {
    /* Landingsside */
    board_create_entry: WithLocation<typeof LOCATIONS.LandingPage> & {
        section: 'hero' | 'usage_map'
    }
    preview_carousel_dot: { index: number }
    preview_carousel_arrow: {
        direction: 'next' | 'prev'
    }
    usage_map_pin_hovered: {
        pin_label: string
    }
    feature_showcase_clicked: {
        feature: 'customization' | 'norway' | 'administration' | 'show_info'
    }

    /* User: create and login */
    user_create_started:
        | WithLocation<typeof LOCATIONS.BoardWithoutUser>
        | (WithLocation<typeof LOCATIONS.UserModal> & {
              context: LoginPage
          })

    user_create_method_selected: WithLocation<typeof LOCATIONS.UserModal> & {
        method: 'email' | 'google'
    }

    user_create_cancelled: WithLocation<typeof LOCATIONS.UserModal> & {
        method: 'cancel_button'
    }

    user_login_started:
        | WithLocation<
              | typeof LOCATIONS.BoardWithoutUser
              | typeof LOCATIONS.NavBar
              | typeof LOCATIONS.LandingPage
          >
        | (WithLocation<typeof LOCATIONS.UserModal> & {
              context: LoginPage
          })

    user_login_method_selected: WithLocation<typeof LOCATIONS.UserModal> & {
        method: 'email' | 'google'
        context: LoginPage
    }

    user_modal_closed: {
        context: LoginPage
    }

    user_forgot_password: WithLocation<typeof LOCATIONS.UserModal>

    user_log_out_started: WithLocation<typeof LOCATIONS.NavBar>

    board_create_without_user: WithLocation<typeof LOCATIONS.UserModal> & {
        context: 'entry'
    }

    /* Tavle uten bruker */
    board_without_user_started:
        | WithLocation<
              | typeof LOCATIONS.NavBar
              | typeof LOCATIONS.LandingPage
              | typeof LOCATIONS.Footer
          >
        | (WithLocation<typeof LOCATIONS.UserModal> & {
              context: LoginPage
          })
    /* Oversikt */
    board_create_started: WithLocation<
        typeof LOCATIONS.Admin | typeof LOCATIONS.Folder
    > & {
        type: 'new' | 'from_local_storage'
    }

    choose_board_type_selected: {
        type: 'arrivals' | 'departures'
    }

    board_created: {
        folder_selected: boolean
        type_selected: 'arrivals' | 'departures'
    }

    board_dismiss_from_local_storage: undefined

    board_create_cancelled: {
        method: 'dismissed' | 'cancel_button'
    }

    board_delete_cancelled: {
        method: 'dismissed' | 'cancel_button'
    }

    folder_create_started: undefined

    folder_created: undefined

    folder_create_cancelled: {
        method: 'dismissed' | 'cancel_button'
    }

    delete_user_cancelled: {
        method: 'dismissed' | 'cancel_button'
    }

    /* Mapper */
    folder_logo_upload_started: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
    }

    folder_logo_upload_cancelled: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
        method: 'dismissed' | 'cancel_button'
    }

    folder_logo_uploaded: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
    }

    folder_members_manage_started: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
    }

    folder_members_manage_cancelled: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
        method: 'dismissed'
    }

    folder_members_managed: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
        method: 'removed' | 'invited'
    }

    folder_delete_started: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
    }

    folder_delete_cancelled: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
        method: 'cancelled' | 'dismissed'
    }

    folder_deleted: WithLocation<typeof LOCATIONS.Folder> & {
        folder_id: string
    }

    /* Tavler */
    board_opened: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.AdminTable
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
    >

    board_copied: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.AdminTable
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
    >

    board_deleted: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.AdminTable
    >

    board_duplicated: WithLocation<typeof LOCATIONS.AdminTable>

    board_published: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.EditBoardPage
    >

    draft_board_publish_started: WithLocation<
        typeof LOCATIONS.EditBoardWithoutUser
    >
    draft_board_published: WithLocation<typeof LOCATIONS.EditBoardWithoutUser>
    draft_board_publish_cancelled: WithLocation<
        typeof LOCATIONS.EditBoardWithoutUser
    >
    draft_board_claimed: WithLocation<typeof LOCATIONS.UserModal>

    custom_url_modal_closed: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.EditBoardPage
    >
    custom_url_modal_opened: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.EditBoardPage
    >
    custom_url_modified: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.EditBoardPage
    >
    custom_url_saved: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.EditBoardPage
    >

    board_name_edit_started: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    >
    board_name_saved: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    >
    board_name_edit_cancelled: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        method: 'dismissed' | 'cancel_button'
    }

    stop_place_deleted: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    >

    stop_place_edit_started: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    >

    stop_place_edit_cancelled: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        unsavedChanges: boolean
    }

    stop_place_edit_discard: WithLocation<
        typeof LOCATIONS.BoardPage | typeof LOCATIONS.BoardWithoutUser
    >

    stop_place_edit_interaction: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        field:
            | 'name'
            | 'offset'
            | 'offset_walking_dist'
            | 'columns'
            | 'view_mode'
            | 'quays_filter'
            | 'stop_place_filter'
            | 'filter_mode'
        action:
            | 'changed'
            | 'toggled_on'
            | 'toggled_off'
            | 'select_all'
            | 'cleared'
            | 'opened'
            | 'closed'
            | 'select_all_groups'
            | 'cleared_groups'
        column_value:
            | 'eta'
            | 'arrival'
            | 'line'
            | 'destination'
            | 'stop_place'
            | 'fromStopPlace'
            | 'platform'
            | 'expected'
            | 'none'
    }

    stop_place_edit_saved: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        name: boolean
        offset: boolean
        offset_walking_dist: boolean
        columns: boolean
        view_mode: boolean
        quays_filter: boolean
        stop_place_filter: boolean
        filter_mode: boolean
    }

    stop_place_moved: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    >

    stop_place_add_interaction: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    > &
        (
            | {
                  field: 'county'
                  action: 'selected' | 'cleared'
              }
            | {
                  field: 'stop_place'
                  action: 'selected' | 'cleared'
                  typeOfPlace: TypeOfPlace
              }
            | {
                  field: 'closest_stop_places'
                  action: 'added' | 'removed'
                  typeOfPlace: TypeOfPlace
                  selectedIndexes?: number[]
              }
        )

    stop_place_added: WithLocation<
        | typeof LOCATIONS.BoardPage
        | typeof LOCATIONS.BoardWithoutUser
        | typeof LOCATIONS.EditBoardPage
        | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        county_count?: number
        typeOfPlace: TypeOfPlace
        selectedIndexes: number[]
    }

    board_settings_changed: {
        location?:
            | typeof LOCATIONS.EditBoardPage
            | typeof LOCATIONS.EditBoardWithoutUser
        setting:
            | 'view_type'
            | 'theme'
            | 'font'
            | 'transport_palette'
            | 'title'
            | 'board_location'
            | 'info_message'
            | 'element_select'
            | 'language'
            | 'layout'
        value:
            | 'combined'
            | 'separate'
            | 'light'
            | 'dark'
            | 'small'
            | 'medium'
            | 'large'
            | 'default'
            | 'blue-bus'
            | 'green-bus'
            | 'brakar'
            | 'atb'
            | 'fram'
            | 'reis'
            | 'changed'
            | 'clock'
            | 'logo'
            | 'nb'
            | 'en'
            | 'auto'
            | 'vertical'
            | 'horizontal'
            | 'highlight'
            | 'grid'
    }

    view_mode_changed: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        value: 'Liggende' | 'Stående'
    }

    preview_settings_toggled: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        action: 'opened' | 'closed'
    }

    preview_screen_size_changed: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    > & {
        value: ScreenSizeKey
    }

    /* Ny feature-varsel */
    new_feature_alert_clicked: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    >
    new_feature_alert_dismissed: WithLocation<
        typeof LOCATIONS.EditBoardPage | typeof LOCATIONS.EditBoardWithoutUser
    >

    /* FAQ */
    faq_link_clicked: WithLocation<
        typeof LOCATIONS.Footer | typeof LOCATIONS.NavBar
    >

    /* Contact form */
    contact_form_opened: undefined
    contact_form_closed: undefined
    contact_form_email_disabled: { disabled: boolean }
    contact_form_submitted: undefined

    /* Other */
    admin_page_opened: WithLocation<Location>
    go_to_home_page: WithLocation<typeof LOCATIONS.NavBar>
    contact_customer_service: WithLocation<typeof LOCATIONS.Footer>
    contact_tavla: WithLocation<typeof LOCATIONS.Footer>
    cookie_settings_opened: WithLocation<typeof LOCATIONS.Footer>
    github_link_clicked: WithLocation<typeof LOCATIONS.Footer>
    survey_set_up_board: undefined
    survey_settings_beta: undefined
}
export type NoProps = undefined

export type TrackingEvent = keyof EventMap
export type EventProps<E extends TrackingEvent> = EventMap[E]

export type CaptureArgs<E extends TrackingEvent> =
    EventProps<E> extends NoProps ? [] : [properties: EventProps<E>]
