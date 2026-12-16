"""The deployed compose files run the backend image CD pushed to GHCR, never a local build.

web, scheduler, celery and celery-beat share one image (the runtime stage of the same Dockerfile, only
the command differs). It is referenced by digest through a variable the deploy scripts
write to the env file, and the variable is required: without it compose stops instead of
starting a stale or empty image reference.
"""

from pathlib import Path

import pytest
import yaml

API_DIR = Path(__file__).resolve().parents[1]
REPO_DIR = API_DIR.parent
DEPLOY_DIR = REPO_DIR / "deploy"
APP_SERVICES = ["web", "scheduler", "celery", "celery-beat"]
DEPLOYED = [
    ("docker-compose.prod.yml", "BACK_IMAGE_TAG", ".env"),
    ("docker-compose.stg.yml", "BACK_IMAGE_TAG_STG", ".env.stg"),
]


def _load(name):
    return yaml.safe_load((DEPLOY_DIR / name).read_text())


@pytest.mark.parametrize(("compose_name", "var", "env_file"), DEPLOYED)
@pytest.mark.parametrize("service", APP_SERVICES)
def test_app_service_runs_the_ghcr_image_and_does_not_build(compose_name, var, env_file, service):
    definition = _load(compose_name)["services"][service]

    assert "build" not in definition, f"{compose_name}:{service} builds on the host"
    assert definition["image"] == (
        f"ghcr.io/lumina-w/terracore-api@${{{var}:?{var} is not set in {env_file}}}"
    )


@pytest.mark.parametrize(("compose_name", "var", "env_file"), DEPLOYED)
def test_the_image_variable_is_documented_in_the_env_example(compose_name, var, env_file):
    example = REPO_DIR / ".env.example" if env_file == ".env" else DEPLOY_DIR / ".env.stg.example"

    assert any(line.startswith(f"{var}=") for line in example.read_text().splitlines())


def test_local_compose_still_builds_the_backend():
    services = yaml.safe_load((REPO_DIR / "compose.yml").read_text())["services"]

    assert any("build" in definition for definition in services.values())


def test_docker_build_context_leaves_every_env_file_out():
    patterns = (API_DIR / "Dockerfile.dockerignore").read_text().splitlines()

    # The context is the repository root: everything is excluded, api/ is let
    # back in, and the env files inside it are excluded again.
    assert patterns.index("*") < patterns.index("!api/")
    assert "api/**/.env" in patterns
    assert "api/**/.env.*" in patterns


def test_ci_builds_the_dockerfiles_that_ship():
    jobs = yaml.safe_load((REPO_DIR / ".github" / "workflows" / "ci.yml").read_text())["jobs"]

    image = next(
        step["with"]
        for step in jobs["api-image"]["steps"]
        if "build-push-action" in step.get("uses", "")
    )
    assert image["context"] == "."
    assert image["file"] == "api/Dockerfile"
    assert image["target"] == "runtime"
    assert any("deploy/Dockerfile.nginx" in step.get("run", "") for step in jobs["deploy"]["steps"])


def test_cd_pushes_the_image_the_compose_files_run():
    jobs = yaml.safe_load((REPO_DIR / ".github" / "workflows" / "cd.yml").read_text())["jobs"]

    meta = next(
        step["with"]
        for step in jobs["api-publish"]["steps"]
        if "metadata-action" in step.get("uses", "")
    )
    assert meta["images"] == "ghcr.io/lumina-w/terracore-api"
