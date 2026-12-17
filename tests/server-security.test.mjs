import assert from 'node:assert/strict';
import test from 'node:test';

import {
    assertSafeOutboundUrl,
    isPrivateNetworkAllowedByDeployment,
    isPublicIpAddress,
    resolveAiCredential,
} from '../app/lib/server-security.mjs';

test('private and loopback IP addresses are rejected by default', async () => {
    for (const address of ['127.0.0.1', '10.0.0.1', '192.168.1.10', '169.254.169.254', '::1']) {
        assert.equal(isPublicIpAddress(address), false, address);
    }
    await assert.rejects(
        assertSafeOutboundUrl('http://127.0.0.1:8080/api'),
        error => error?.code === 'OUTBOUND_REQUEST_BLOCKED',
    );
});

test('private addresses require an explicit trusted deployment or caller policy', async () => {
    const parsed = await assertSafeOutboundUrl('http://127.0.0.1:8080/api', {
        allowPrivateNetwork: true,
    });
    assert.equal(parsed.hostname, '127.0.0.1');
    const previous = process.env.AUTHOR_ALLOW_PRIVATE_NETWORK;
    try {
        delete process.env.AUTHOR_ALLOW_PRIVATE_NETWORK;
        assert.equal(isPrivateNetworkAllowedByDeployment(), false);
        process.env.AUTHOR_ALLOW_PRIVATE_NETWORK = '1';
        assert.equal(isPrivateNetworkAllowedByDeployment(), true);
        const parsedPrivate = await assertSafeOutboundUrl('http://192.168.1.10:11434/v1', { allowPrivateNetwork: true });
        assert.equal(parsedPrivate.hostname, '192.168.1.10');
    } finally {
        if (previous === undefined) delete process.env.AUTHOR_ALLOW_PRIVATE_NETWORK;
        else process.env.AUTHOR_ALLOW_PRIVATE_NETWORK = previous;
    }
});

test('client-owned keys may use their client-selected endpoint', () => {
    const result = resolveAiCredential({
        clientApiKey: 'client-key',
        clientBaseUrl: 'https://client.example/v1/',
        envApiKey: 'server-key',
        envBaseUrl: 'https://server.example/v1',
    });
    assert.deepEqual(result, {
        apiKey: 'client-key',
        baseUrl: 'https://client.example/v1',
    });
});

test('self-hosted server keys work only with the fixed server endpoint', () => {
    const base = {
        clientApiKey: '',
        envApiKey: 'server-key',
        envBaseUrl: 'https://server.example/v1/',
    };
    const expected = { apiKey: 'server-key', baseUrl: 'https://server.example/v1' };
    // 自用网页版：浏览器未提供密钥时可直接使用服务端 .env 配置。
    assert.deepEqual(resolveAiCredential({ ...base, clientBaseUrl: '' }), expected);
    assert.deepEqual(resolveAiCredential({ ...base, clientBaseUrl: 'https://server.example/v1' }), expected);
    // 服务端密钥绝不能随浏览器传入的地址发往其他上游。
    assert.throws(
        () => resolveAiCredential({ ...base, clientBaseUrl: 'https://attacker.example/v1' }),
        error => error?.code === 'SERVER_CREDENTIAL_BLOCKED',
    );
    // 没配置固定地址时，服务端密钥即使请求来自本机也拒绝使用。
    assert.throws(
        () => resolveAiCredential({ ...base, envBaseUrl: '', clientBaseUrl: 'https://server.example/v1' }),
        error => error?.code === 'SERVER_CREDENTIAL_BLOCKED',
    );
});

test('client key still overrides a configured server key and may select its own endpoint', () => {
    assert.deepEqual(resolveAiCredential({
        clientApiKey: 'client-key',
        clientBaseUrl: 'https://client.example/v1/',
        envApiKey: 'server-key',
        envBaseUrl: 'https://server.example/v1',
    }), { apiKey: 'client-key', baseUrl: 'https://client.example/v1' });
    assert.deepEqual(resolveAiCredential({
        clientApiKey: '', envApiKey: '', envBaseUrl: 'https://server.example/v1', clientBaseUrl: 'https://client.example/v1',
    }), { apiKey: '', baseUrl: 'https://client.example/v1' });
});

test('代理 fake-ip 假地址（198.18.0.0/15）单独识别，仍不算公网', async () => {
    const { isFakeIpAddress, isPublicIpAddress, isOutboundRequestBlocked, FAKE_IP_BLOCKED_CODE } = await import('../app/lib/server-security.mjs');
    for (const address of ['198.18.0.1', '198.19.0.10', '::ffff:198.18.0.2']) {
        assert.equal(isFakeIpAddress(address), true, address);
        assert.equal(isPublicIpAddress(address), false, address);
    }
    for (const address of ['198.20.0.1', '8.8.8.8', '192.168.1.1', '']) {
        assert.equal(isFakeIpAddress(address), false, address);
    }
    assert.equal(isOutboundRequestBlocked({ code: FAKE_IP_BLOCKED_CODE }), true);
});
