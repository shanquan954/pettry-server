import request from 'supertest';

let app: any;
let _accessToken: string;
let _refreshToken: string;

/**
 * 设置应用实例
 */
export const setApp = (nestApp: any) => {
    app = nestApp.getHttpServer();
};

/**
 * 管理员登录
 */
export const loginAsAdmin = async (): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await request(app)
        .post('/auth/login')
        .send({ username: 'admin', password: 'shanquan' })
        .expect(201);
    _accessToken = response.body.data.accessToken;
    _refreshToken = response.body.data.refreshToken;

    return { accessToken: _accessToken, refreshToken: _refreshToken };
};

/**
 * 获取访问令牌
 */
export const getAccessToken = () => _accessToken;

/**
 * 获取刷新令牌
 */
export const getRefreshToken = () => _refreshToken;

/**
 * 设置访问令牌
 */
export const setAccessToken = (token: string) => { _accessToken = token; };

/**
 * 设置刷新令牌
 */
export const setRefreshToken = (token: string) => { _refreshToken = token; };

/**
 * 刷新认证令牌
 */
export const refreshAuthToken = async (): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await request(app)
        .post('/auth/refresh_token')
        .send({ refresh_token: _refreshToken })
        .expect(201);

    return { accessToken: response.body.data.accessToken, refreshToken: response.body.data.refreshToken };
};

/**
 * 在菜单树中查找菜单
 */
export const findMenuById = (menus: any[], id: number): any => {
    for (const menu of menus) {
        if (menu.id === id) return menu;
        if (menu.children?.length) {
            const found = findMenuById(menu.children, id);
            if (found) return found;
        }
    }
    return null;
};
