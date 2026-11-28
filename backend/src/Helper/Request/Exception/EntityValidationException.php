<?php

declare(strict_types=1);

namespace App\Helper\Request\Exception;

use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

class EntityValidationException extends HttpException implements HttpExceptionInterface
{
}
