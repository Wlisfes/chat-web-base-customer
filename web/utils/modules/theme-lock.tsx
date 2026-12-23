/**登录、注册、站点根目录固定暗黑，不跟随用户主题偏好。**/
export function isDarkLockedPath(path: string) {
    const pathname = path.split('?')[0].split('#')[0]
    return pathname === '/' || pathname === '/main/login' || pathname === '/main/register'
}
