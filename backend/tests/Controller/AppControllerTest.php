<?php

declare(strict_types=1);

namespace App\Tests\Controller;

class AppControllerTest extends AbstractControllerTestCase
{
    public function testInfo(): void
    {
        $this->client->request('GET', '/api/info');
        $this->assertResponseCode(200);
        $jsonResponse = $this->getResponseJson($this->client->getResponse());

        self::assertArrayHasKey('version', $jsonResponse);
    }

    public function testMeOk(): void
    {
        $this->loginUser($this->client);

        $this->client->request('GET', '/api/me');
        $this->assertResponseCode(200);
        $jsonResponse = $this->getResponseJson($this->client->getResponse());

        self::assertEquals([
            'username' => 'admin',
            'roles' => ['ROLE_ADMIN', 'ROLE_USER'],
        ], $jsonResponse);
    }

    public function testError404(): void
    {
        $this->client->request('GET', '/api/does/not/exist');
        $this->assertResponseCode(404);
        $jsonResponse = $this->getResponseJson($this->client->getResponse());
        self::assertEquals('No route found for "GET http://localhost/api/does/not/exist"', $jsonResponse['message']);
    }
}
