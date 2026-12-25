<script lang="tsx">
import { ApplicationWeb, Chat, ChatLaunch, ChartHistogram, GuiManagement, TaskTools, FolderMoveTo, CloudDataOps } from '@vicons/carbon'
import { fetchMenuIcon } from '@/utils/modules/component'
import { computed, defineComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** 短信模块侧栏菜单。 */
export default defineComponent({
    name: 'LayoutCommonSmsSider',
    setup() {
        const route = useRoute()
        const router = useRouter()
        const options = computed(() => [
            { label: '首页概览', key: '/web/sms/home', icon: fetchMenuIcon(ApplicationWeb) },
            { label: '短信应用', key: '/web/sms/app', icon: fetchMenuIcon(Chat) },
            { label: '短信模板', key: '/web/sms/template', icon: fetchMenuIcon(GuiManagement) },
            { label: '号码文件', key: '/web/sms/folder', icon: fetchMenuIcon(FolderMoveTo) },
            { label: '发送短信', key: '/web/sms/send', icon: fetchMenuIcon(ChatLaunch) },
            { label: '发送任务', key: '/web/sms/task', icon: fetchMenuIcon(TaskTools, 26) },
            { label: '发送记录', key: '/web/sms/record', icon: fetchMenuIcon(CloudDataOps) },
            { label: '发送统计', key: '/web/sms/stat', icon: fetchMenuIcon(ChartHistogram) }
        ])

        return () => (
            <div class="layout-common-sms-sider flex flex-col select-none overflow-hidden">
                <n-menu
                    style={{ '--n-item-height': '42px' }}
                    accordion
                    root-indent={14}
                    collapsed-width={64}
                    value={route.path}
                    options={options.value}
                    onUpdate:value={(key: string) => router.push(key)}
                />
            </div>
        )
    }
})
</script>
